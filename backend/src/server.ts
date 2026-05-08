import type { IncomingMessage } from "node:http";
import { networkInterfaces } from "node:os";

import Fastify from "fastify";
import cors from "@fastify/cors";

import { getDashboardPayload } from "./dashboard.js";
import { readStore, writeStore } from "./store.js";
import type { Activity, ChecklistItem, Product } from "./types.js";

const isProduction = process.env.NODE_ENV === "production";
const requestStartKey = Symbol("requestStartAt");

const app = Fastify({
  disableRequestLogging: true,
  logger: isProduction
    ? {
        level: process.env.LOG_LEVEL ?? "info",
      }
    : {
        level: process.env.LOG_LEVEL ?? "info",
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "HH:MM:ss",
            ignore: "pid,hostname",
            singleLine: true,
            sync: true,
          },
        },
      },
});

const getLocalNetworkUrls = (port: number) => {
  const nets = networkInterfaces();
  const urls = new Set<string>();

  for (const netList of Object.values(nets)) {
    if (!netList) continue;
    for (const net of netList) {
      if (net.family !== "IPv4" || net.internal) continue;
      urls.add(`http://${net.address}:${port}`);
    }
  }

  return Array.from(urls);
};

app.addHook("onRequest", async (request) => {
  (request.raw as IncomingMessage & { [requestStartKey]?: bigint })[requestStartKey] = process.hrtime.bigint();
});

app.addHook("onResponse", async (request, reply) => {
  const startAt = (request.raw as IncomingMessage & { [requestStartKey]?: bigint })[requestStartKey];
  const elapsedMs = startAt ? Number(process.hrtime.bigint() - startAt) / 1_000_000 : 0;

  app.log.info(
    `[${reply.statusCode}] ${request.method} ${request.url} (${elapsedMs.toFixed(1)} ms)`,
  );
});

await app.register(cors, {
  origin: true,
});

app.get("/health", async () => {
  return {
    status: "ok",
    timestamp: new Date().toISOString(),
  };
});

app.get("/api/dashboard", async () => {
  const store = await readStore();
  return {
    ...getDashboardPayload(store.activities, store.products),
    activities: store.activities,
    products: store.products,
  };
});

app.get("/api/activities", async () => {
  const store = await readStore();
  return store.activities;
});

app.post<{
  Body: Pick<Activity, "name" | "time">;
}>("/api/activities", async (request, reply) => {
  const { name, time } = request.body;

  if (!name?.trim() || !time?.trim()) {
    return reply.status(400).send({ message: "name and time are required" });
  }

  const store = await readStore();
  const activity: Activity = {
    id: `act-${Date.now()}`,
    name: name.trim(),
    time: time.trim(),
    items: [],
  };

  store.activities.unshift(activity);
  await writeStore(store);
  return reply.status(201).send(activity);
});

app.post<{
  Params: { activityId: string };
  Body: Pick<ChecklistItem, "label">;
}>("/api/activities/:activityId/items", async (request, reply) => {
  const { activityId } = request.params;
  const { label } = request.body;

  if (!label?.trim()) {
    return reply.status(400).send({ message: "label is required" });
  }

  const store = await readStore();
  const activity = store.activities.find((entry) => entry.id === activityId);
  if (!activity) {
    return reply.status(404).send({ message: "activity not found" });
  }

  const item: ChecklistItem = {
    id: `item-${Date.now()}`,
    label: label.trim(),
    done: false,
  };

  activity.items.push(item);
  await writeStore(store);
  return reply.status(201).send(item);
});

app.patch<{
  Params: { activityId: string; itemId: string };
}>("/api/activities/:activityId/items/:itemId/toggle", async (request, reply) => {
  const { activityId, itemId } = request.params;
  const store = await readStore();

  const activity = store.activities.find((entry) => entry.id === activityId);
  if (!activity) {
    return reply.status(404).send({ message: "activity not found" });
  }

  const item = activity.items.find((entry) => entry.id === itemId);
  if (!item) {
    return reply.status(404).send({ message: "item not found" });
  }

  item.done = !item.done;
  await writeStore(store);
  return item;
});

app.get("/api/products", async () => {
  const store = await readStore();
  return store.products;
});

app.post<{
  Body: Pick<Product, "name" | "brand" | "category" | "notes" | "expiryDate">;
}>("/api/products", async (request, reply) => {
  const { name, brand, category, notes, expiryDate } = request.body;

  if (!name?.trim() || !brand?.trim() || !category?.trim()) {
    return reply.status(400).send({ message: "name, brand, and category are required" });
  }

  const store = await readStore();
  const product: Product = {
    id: `prod-${Date.now()}`,
    name: name.trim(),
    brand: brand.trim(),
    category: category.trim(),
    notes: notes?.trim(),
    expiryDate: expiryDate?.trim(),
  };

  store.products.unshift(product);
  await writeStore(store);
  return reply.status(201).send(product);
});

const port = Number(process.env.PORT ?? 4000);
const host = process.env.HOST ?? "0.0.0.0";

try {
  await app.listen({ port, host });
  app.log.info("=======================================");
  app.log.info("Skincare API is running");
  app.log.info(`Local:   http://localhost:${port}`);
  for (const lanUrl of getLocalNetworkUrls(port)) {
    app.log.info(`Network: ${lanUrl}`);
  }
  app.log.info("Endpoints:");
  app.log.info("  GET    /health");
  app.log.info("  GET    /api/dashboard");
  app.log.info("  GET    /api/activities");
  app.log.info("  POST   /api/activities");
  app.log.info("  POST   /api/activities/:activityId/items");
  app.log.info("  PATCH  /api/activities/:activityId/items/:itemId/toggle");
  app.log.info("  GET    /api/products");
  app.log.info("  POST   /api/products");
  app.log.info("=======================================");
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
