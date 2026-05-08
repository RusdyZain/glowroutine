import {
  AlarmClock,
  BarChart3,
  Bell,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Droplets,
  Flame,
  Home,
  Layers,
  MoonStar,
  Package,
  PlusCircle,
  Search,
  Settings,
  Sparkles,
  Sun,
  Trophy,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import type { Activity, DashboardPayload, Product } from "./types";

const categoryPillColors = [
  "from-amber-50 to-amber-100 text-amber-700",
  "from-violet-50 to-violet-100 text-violet-700",
  "from-emerald-50 to-emerald-100 text-emerald-700",
  "from-rose-50 to-rose-100 text-rose-700",
  "from-cyan-50 to-cyan-100 text-cyan-700",
  "from-indigo-50 to-indigo-100 text-indigo-700",
];

const navItems = [
  { label: "Dashboard", icon: Home, active: true },
  { label: "My Routines", icon: CheckSquare, active: false },
  { label: "Calendar", icon: CalendarDays, active: false },
  { label: "Products", icon: Package, active: false },
  { label: "Progress", icon: BarChart3, active: false },
  { label: "Settings", icon: Settings, active: false },
];

const quickActionIcons = [Sparkles, PlusCircle, AlarmClock, CalendarDays] as const;

const statusClasses: Record<DashboardPayload["weeklyCalendar"][number]["status"], string> = {
  done: "bg-emerald-100 text-emerald-700 border-emerald-200",
  partial: "bg-amber-100 text-amber-700 border-amber-200",
  missed: "bg-rose-100 text-rose-700 border-rose-200",
  scheduled: "bg-blue-100 text-blue-700 border-blue-200",
};

const badgeClasses = [
  "bg-amber-100 text-amber-700 border-amber-200",
  "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200",
  "bg-emerald-100 text-emerald-700 border-emerald-200",
];

const fetchDashboard = async (): Promise<DashboardPayload> => {
  const response = await fetch("/api/dashboard");
  if (!response.ok) {
    throw new Error("failed to load dashboard");
  }
  return (await response.json()) as DashboardPayload;
};

const toggleChecklist = async (activityId: string, itemId: string) => {
  const response = await fetch(`/api/activities/${activityId}/items/${itemId}/toggle`, {
    method: "PATCH",
  });
  if (!response.ok) {
    throw new Error("failed to toggle checklist item");
  }
};

const getProgress = (activity: Activity) => {
  if (activity.items.length === 0) return 0;
  const completed = activity.items.filter((item) => item.done).length;
  return Math.round((completed / activity.items.length) * 100);
};

const getExpiryMeta = (product: Product) => {
  if (!product.expiryDate) {
    return { label: "No expiry date", className: "bg-slate-100 text-slate-600 border-slate-200" };
  }

  const now = new Date();
  const expiry = new Date(product.expiryDate);
  const days = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (Number.isNaN(expiry.getTime())) {
    return { label: "Invalid date", className: "bg-slate-100 text-slate-600 border-slate-200" };
  }

  if (days < 0) {
    return { label: "Expired", className: "bg-rose-100 text-rose-700 border-rose-200" };
  }

  if (days <= 30) {
    return { label: `${days} days left`, className: "bg-amber-100 text-amber-700 border-amber-200" };
  }

  return { label: "Safe", className: "bg-emerald-100 text-emerald-700 border-emerald-200" };
};

function App() {
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const payload = await fetchDashboard();
        setDashboard(payload);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "unknown error");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  const activeItems = useMemo(() => {
    if (!dashboard) return [];
    return dashboard.activities
      .flatMap((activity) => activity.items.map((item) => ({ ...item, activityId: activity.id })))
      .slice(0, 8);
  }, [dashboard]);

  const onToggleItem = async (activityId: string, itemId: string) => {
    if (!dashboard) return;
    try {
      await toggleChecklist(activityId, itemId);
      setDashboard((previous) => {
        if (!previous) return previous;
        const updatedActivities = previous.activities.map((activity) => {
          if (activity.id !== activityId) return activity;
          const updatedItems = activity.items.map((item) =>
            item.id === itemId ? { ...item, done: !item.done } : item,
          );
          return { ...activity, items: updatedItems };
        });
        return { ...previous, activities: updatedActivities };
      });
    } catch {
      setError("failed to update checklist");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-violet-50/80 to-indigo-50 p-3 md:p-5">
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-[1680px] overflow-hidden rounded-[34px] border border-white/70 bg-white/95 shadow-[0_24px_65px_rgba(64,93,167,0.17)]">
        <aside className="hidden w-[260px] flex-col border-r border-slate-100 bg-gradient-to-b from-slate-50 to-white px-5 py-6 lg:flex">
          <div className="mb-8 flex items-center gap-3">
            <div className="grid h-11 w-11 place-content-center rounded-xl bg-gradient-to-br from-fuchsia-400 to-rose-400 text-white shadow-soft">
              <Sparkles size={22} />
            </div>
            <div>
              <p className="text-[29px] font-extrabold leading-none tracking-tight text-slate-900">GlowRoutine</p>
              <p className="text-sm text-slate-500">Skincare Journey Tracker</p>
            </div>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => (
              <button
                className={[
                  "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-[17px] font-semibold transition",
                  item.active
                    ? "bg-fuchsia-100 text-fuchsia-700"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-700",
                ].join(" ")}
                key={item.label}
                type="button"
              >
                <item.icon size={20} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-auto rounded-3xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-3">
              <div className="grid h-10 w-10 place-content-center rounded-xl bg-fuchsia-50 text-fuchsia-500">
                <Sparkles size={20} />
              </div>
              <div>
                <p className="text-base font-bold text-slate-800">Need Routine Ideas?</p>
                <p className="text-sm text-slate-500">Get personalized suggestions.</p>
              </div>
            </div>
            <button
              className="mt-2 flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-fuchsia-600 transition hover:border-fuchsia-300"
              type="button"
            >
              Explore Tips <ChevronRight size={16} />
            </button>
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col p-4 md:p-5">
          <header className="mb-4 flex flex-wrap items-center gap-3 rounded-[24px] border border-slate-100 bg-white p-3 md:mb-5 md:p-4">
            <label className="group flex min-w-[260px] flex-1 items-center gap-3 rounded-full border border-fuchsia-100 bg-gradient-to-br from-white to-fuchsia-50 px-4 py-3">
              <Search className="text-slate-400 group-focus-within:text-fuchsia-500" size={20} />
              <input
                className="w-full bg-transparent text-[16px] text-slate-700 outline-none placeholder:text-slate-400"
                placeholder="Search routine, products, reminders..."
                type="search"
              />
            </label>
            <button
              className="relative grid h-12 w-12 place-content-center rounded-full border border-slate-200 text-slate-500 transition hover:border-fuchsia-200 hover:text-fuchsia-500"
              type="button"
            >
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-rose-500"></span>
            </button>
            <button className="flex items-center gap-3 rounded-full border border-slate-200 px-3 py-2" type="button">
              <img
                alt="profile"
                className="h-10 w-10 rounded-full object-cover"
                src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80"
              />
              <span className="text-[17px] font-semibold text-slate-700">Alya</span>
              <ChevronDown className="text-slate-500" size={18} />
            </button>
          </header>

          {loading ? (
            <div className="grid min-h-[320px] place-content-center rounded-panel border border-slate-100 bg-white text-slate-500">
              Loading dashboard...
            </div>
          ) : error ? (
            <div className="rounded-panel border border-rose-200 bg-rose-50 p-6 text-rose-700">{error}</div>
          ) : dashboard ? (
            <section className="space-y-4 md:space-y-5">
              <div className="grid gap-4 xl:grid-cols-[1fr_1.35fr]">
                <div className="animate-fadeSlide rounded-panel border border-fuchsia-100 bg-gradient-to-br from-fuchsia-100/80 via-rose-50 to-white p-5">
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <h1 className="max-w-[460px] text-[44px] font-extrabold leading-[1.05] tracking-tight text-slate-900 md:text-[54px]">
                        {dashboard.greeting}
                      </h1>
                      <p className="mt-2 max-w-[500px] text-[16px] text-slate-600">{dashboard.subGreeting}</p>
                    </div>
                    <button className="rounded-2xl bg-white p-3 text-fuchsia-500 shadow-soft" type="button">
                      <CalendarDays size={20} />
                    </button>
                  </div>

                  <div className="mb-5 flex gap-2">
                    <span className="h-2.5 w-6 rounded-full bg-fuchsia-500"></span>
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300"></span>
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-200"></span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-3">
                    <article className="rounded-3xl bg-white p-4 shadow-[0_16px_35px_rgba(219,39,119,0.12)]">
                      <div className="mb-3 grid h-12 w-12 place-content-center rounded-2xl bg-fuchsia-100 text-fuchsia-600">
                        <CheckCircle2 size={23} />
                      </div>
                      <p className="text-[31px] font-extrabold text-slate-900">{dashboard.summary.todayCompletion}%</p>
                      <p className="text-sm text-slate-500">Today completion</p>
                    </article>

                    <article className="rounded-3xl bg-white p-4 shadow-[0_16px_35px_rgba(168,85,247,0.12)]">
                      <div className="mb-3 grid h-12 w-12 place-content-center rounded-2xl bg-amber-100 text-amber-600">
                        <Flame size={23} />
                      </div>
                      <p className="text-[31px] font-extrabold text-slate-900">{dashboard.summary.streakDays} days</p>
                      <p className="text-sm text-slate-500">Current streak</p>
                    </article>

                    <article className="rounded-3xl bg-white p-4 shadow-[0_16px_35px_rgba(16,185,129,0.13)]">
                      <div className="mb-3 grid h-12 w-12 place-content-center rounded-2xl bg-emerald-100 text-emerald-600">
                        <Package size={23} />
                      </div>
                      <p className="text-[31px] font-extrabold text-slate-900">
                        {dashboard.summary.productsExpiringSoon}
                      </p>
                      <p className="text-sm text-slate-500">Products expiring soon</p>
                    </article>
                  </div>
                </div>

                <div className="animate-fadeSlide rounded-panel border border-slate-100 bg-white p-4 [animation-delay:120ms]">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-[29px] font-bold text-slate-900">Today Routine Overview</h2>
                    <button className="text-sm font-semibold text-fuchsia-600" type="button">
                      Start Today&apos;s Routine
                    </button>
                  </div>
                  <div className="grid gap-3 lg:grid-cols-[1.3fr_1fr]">
                    <div className="rounded-3xl border border-slate-100 bg-gradient-to-br from-rose-50/90 to-fuchsia-50 p-4">
                      <p className="mb-3 text-base font-semibold text-slate-700">Routine Progress</p>
                      <div className="space-y-3">
                        {dashboard.activities.slice(0, 4).map((activity) => {
                          const progress = getProgress(activity);
                          return (
                            <article className="rounded-2xl bg-white p-3" key={activity.id}>
                              <div className="mb-1 flex items-center justify-between">
                                <p className="text-sm font-semibold text-slate-700">{activity.name}</p>
                                <p className="text-sm font-semibold text-fuchsia-600">{progress}%</p>
                              </div>
                              <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 to-rose-400"
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                              <p className="text-xs text-slate-500">{activity.time}</p>
                            </article>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                      <p className="mb-3 text-base font-semibold text-slate-700">Skin Condition Tracker</p>
                      <div className="space-y-3">
                        {dashboard.skinMetrics.map((metric) => {
                          const rawValue = metric.unit === "/5" ? metric.value * 20 : metric.value;
                          const display = metric.unit === "/5" ? `${metric.value}${metric.unit}` : `${metric.value}${metric.unit}`;
                          return (
                            <article className="rounded-2xl bg-white p-3" key={metric.label}>
                              <div className="mb-1 flex items-center justify-between">
                                <p className="text-sm font-semibold text-slate-700">{metric.label}</p>
                                <p className="text-sm font-semibold text-indigo-600">{display}</p>
                              </div>
                              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-400"
                                  style={{ width: `${rawValue}%` }}
                                />
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="animate-fadeSlide rounded-panel border border-slate-100 bg-white p-4 [animation-delay:170ms]">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-[29px] font-bold text-slate-900">Routine Categories</h2>
                  <button className="text-sm font-semibold text-fuchsia-600" type="button">
                    Manage Categories
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {dashboard.routineCategories.map((category, index) => (
                    <span
                      className={`inline-flex rounded-full bg-gradient-to-r px-4 py-2 text-sm font-semibold ${categoryPillColors[index % categoryPillColors.length]}`}
                      key={category}
                    >
                      {category}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 xl:grid-cols-[1.25fr_1.1fr_0.9fr]">
                <div className="animate-fadeSlide rounded-panel border border-slate-100 bg-white p-4 [animation-delay:200ms]">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-[29px] font-bold text-slate-900">Upcoming Skincare Schedule</h2>
                    <button className="text-sm font-semibold text-fuchsia-600" type="button">
                      View All
                    </button>
                  </div>
                  <div className="space-y-2">
                    {dashboard.upcomingEvents.map((event) => (
                      <article
                        className="flex items-start gap-3 rounded-2xl bg-gradient-to-r from-rose-50 to-fuchsia-50 p-3"
                        key={event.title}
                      >
                        <div className="rounded-xl bg-white px-3 py-2 text-center">
                          <p className="text-xs font-bold tracking-wider text-fuchsia-600">{event.dayLabel}</p>
                          <p className="text-sm font-semibold text-slate-700">{event.time}</p>
                        </div>
                        <div>
                          <p className="text-base font-semibold text-slate-800">{event.title}</p>
                          <p className="text-sm text-slate-600">{event.description}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                <div className="animate-fadeSlide rounded-panel border border-slate-100 bg-white p-4 [animation-delay:240ms]">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-[29px] font-bold text-slate-900">Skincare Education</h2>
                    <button className="text-sm font-semibold text-fuchsia-600" type="button">
                      View All
                    </button>
                  </div>
                  <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-blue-50 to-violet-100/70 p-4">
                    <div className="flex items-start gap-3">
                      <div className="grid h-14 w-14 place-content-center rounded-2xl bg-indigo-500 text-white shadow-soft">
                        <Droplets size={24} />
                      </div>
                      <div className="flex-1">
                        <p className="text-[24px] font-extrabold leading-tight text-slate-900">
                          {dashboard.skincareEducation.title}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">{dashboard.skincareEducation.description}</p>
                        <button
                          className="mt-3 rounded-full bg-indigo-500 px-5 py-2 text-sm font-semibold text-white"
                          type="button"
                        >
                          {dashboard.skincareEducation.buttonLabel}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl border border-slate-200 p-3">
                    <p className="mb-2 text-[15px] font-semibold text-slate-700">Today&apos;s Checklist</p>
                    <div className="space-y-2">
                      {activeItems.length === 0 ? (
                        <p className="text-sm text-slate-500">No checklist item found.</p>
                      ) : (
                        activeItems.map((item) => (
                          <label className="flex cursor-pointer items-center gap-2 text-sm" key={item.id}>
                            <input
                              checked={item.done}
                              className="h-4 w-4 rounded border-slate-300 text-fuchsia-500 focus:ring-fuchsia-500"
                              onChange={() => onToggleItem(item.activityId, item.id)}
                              type="checkbox"
                            />
                            <span className={item.done ? "text-slate-400 line-through" : "text-slate-700"}>
                              {item.label}
                            </span>
                          </label>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="animate-fadeSlide rounded-panel border border-slate-100 bg-white p-4 [animation-delay:280ms]">
                  <h2 className="mb-4 text-[26px] font-bold text-slate-900">Quick Action</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {dashboard.quickActions.map((action, index) => {
                      const Icon = quickActionIcons[index % quickActionIcons.length];
                      return (
                        <button
                          className="flex flex-col items-center gap-1 rounded-2xl bg-gradient-to-b from-slate-50 to-rose-50 px-3 py-4 text-sm font-semibold text-slate-700 transition hover:from-rose-100 hover:to-white"
                          key={action}
                          type="button"
                        >
                          <Icon size={17} />
                          {action}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 rounded-2xl border border-slate-200 p-3">
                    <p className="text-[13px] font-semibold uppercase tracking-wider text-slate-500">
                      consistency
                    </p>
                    <p className="mt-1 text-4xl font-extrabold text-slate-900">{dashboard.summary.consistency}%</p>
                    <p className="text-sm text-slate-500">Based on completed skincare steps.</p>
                  </div>

                  <div className="mt-3 space-y-2">
                    {dashboard.badges.map((badge, index) => (
                      <span
                        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${badgeClasses[index % badgeClasses.length]}`}
                        key={badge}
                      >
                        <Trophy size={14} />
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
                <div className="animate-fadeSlide rounded-panel border border-slate-100 bg-white p-4 [animation-delay:320ms]">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-[29px] font-bold text-slate-900">Weekly Consistency Calendar</h2>
                    <button className="text-sm font-semibold text-fuchsia-600" type="button">
                      Open Full Calendar
                    </button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                    {dashboard.weeklyCalendar.map((entry) => (
                      <article
                        className={`rounded-2xl border px-3 py-3 ${statusClasses[entry.status]}`}
                        key={`${entry.day}-${entry.routine}`}
                      >
                        <p className="text-xs font-bold uppercase tracking-wider">{entry.day}</p>
                        <p className="mt-1 text-sm font-semibold">{entry.routine}</p>
                        <p className="mt-1 text-xs capitalize">{entry.status}</p>
                      </article>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-700">Done</span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-700">Partial</span>
                    <span className="rounded-full bg-rose-100 px-2.5 py-1 font-semibold text-rose-700">Missed</span>
                    <span className="rounded-full bg-blue-100 px-2.5 py-1 font-semibold text-blue-700">Scheduled</span>
                  </div>
                </div>

                <div className="animate-fadeSlide rounded-panel border border-slate-100 bg-white p-4 [animation-delay:360ms]">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-[29px] font-bold text-slate-900">Product Inventory</h2>
                    <button className="text-sm font-semibold text-fuchsia-600" type="button">
                      Add Product
                    </button>
                  </div>
                  <div className="space-y-2">
                    {dashboard.products.length === 0 ? (
                      <p className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-500">
                        No product yet. Start by adding your first skincare product.
                      </p>
                    ) : (
                      dashboard.products.map((product) => {
                        const expiryMeta = getExpiryMeta(product);
                        return (
                          <article className="rounded-2xl border border-slate-200 p-3" key={product.id}>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-base font-semibold text-slate-800">{product.name}</p>
                                <p className="text-sm text-slate-500">
                                  {product.brand} • {product.category}
                                </p>
                              </div>
                              <span
                                className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${expiryMeta.className}`}
                              >
                                {expiryMeta.label}
                              </span>
                            </div>
                            {product.notes ? <p className="mt-1 text-xs text-slate-500">{product.notes}</p> : null}
                          </article>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              <div className="grid gap-3 rounded-panel border border-slate-100 bg-white p-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[29px] font-bold text-slate-900">My Routines</h2>
                  <p className="text-sm text-slate-500">{dashboard.activities.length} activities</p>
                </div>
                <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                  {dashboard.activities.map((activity: Activity) => {
                    const progress = getProgress(activity);
                    return (
                      <article className="rounded-2xl border border-slate-200 p-3" key={activity.id}>
                        <div className="mb-2 flex items-start justify-between">
                          <div>
                            <p className="text-[18px] font-bold text-slate-900">{activity.name}</p>
                            <p className="text-sm text-slate-500">{activity.time}</p>
                          </div>
                          <span className="rounded-full bg-fuchsia-100 px-2.5 py-1 text-xs font-semibold text-fuchsia-700">
                            <Flame size={13} className="mb-0.5 mr-1 inline-block" />
                            Streak
                          </span>
                        </div>
                        <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 to-rose-400"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <p className="text-sm text-slate-600">
                          {activity.items.filter((item) => item.done).length}/{activity.items.length} checklist done
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {activity.items.map((item) => (
                            <span
                              className={[
                                "rounded-full px-2 py-1 text-xs",
                                item.done ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600",
                              ].join(" ")}
                              key={item.id}
                            >
                              {item.done ? <CheckCircle2 className="mr-1 inline-block" size={11} /> : null}
                              {item.label}
                            </span>
                          ))}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : null}
        </main>
      </div>
    </div>
  );
}

export default App;
