import { copyFile, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { Store } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const baseFile = path.resolve(__dirname, "../data/store.json");
const runtimeFile = path.resolve(__dirname, "../data/store.runtime.json");

let runtimeReady = false;

const ensureRuntimeStore = async () => {
  if (runtimeReady) {
    return;
  }

  await copyFile(baseFile, runtimeFile).catch(async () => {
    const emptyStore: Store = { activities: [], products: [] };
    await writeFile(runtimeFile, JSON.stringify(emptyStore, null, 2), "utf-8");
  });

  runtimeReady = true;
};

export const readStore = async (): Promise<Store> => {
  await ensureRuntimeStore();
  const content = await readFile(runtimeFile, "utf-8");
  return JSON.parse(content) as Store;
};

export const writeStore = async (store: Store): Promise<void> => {
  await ensureRuntimeStore();
  await writeFile(runtimeFile, JSON.stringify(store, null, 2), "utf-8");
};
