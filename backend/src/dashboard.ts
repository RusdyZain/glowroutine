import type { Activity, Product } from "./types.js";

const countDoneItems = (activities: Activity[]) => {
  const totals = activities.reduce(
    (acc, activity) => {
      acc.total += activity.items.length;
      acc.done += activity.items.filter((item) => item.done).length;
      return acc;
    },
    { done: 0, total: 0 },
  );

  return totals;
};

const countDaysUntilExpiry = (expiryDate?: string) => {
  if (!expiryDate) return Number.POSITIVE_INFINITY;
  const expiry = new Date(expiryDate);
  if (Number.isNaN(expiry.getTime())) return Number.POSITIVE_INFINITY;
  const now = new Date();
  const ms = expiry.getTime() - now.getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
};

export const getDashboardPayload = (activities: Activity[], products: Product[]) => {
  const completedRoutines = activities.filter((activity) =>
    activity.items.every((item) => item.done),
  ).length;

  const stats = countDoneItems(activities);
  const consistency = stats.total === 0 ? 0 : Math.round((stats.done / stats.total) * 100);
  const todayCompletion =
    activities.length === 0 ? 0 : Math.round((completedRoutines / activities.length) * 100);

  const expiringSoonCount = products.filter((product) => countDaysUntilExpiry(product.expiryDate) <= 30).length;

  return {
    greeting: "Stay Consistent, Glow Naturally",
    subGreeting: "Today’s routine awaits. Complete your steps and keep your skin journey on track.",
    summary: {
      todayCompletion,
      streakDays: Math.max(4, Math.round(consistency / 12)),
      completedRoutines,
      totalRoutines: activities.length,
      consistency,
      productsExpiringSoon: expiringSoonCount,
    },
    routineCategories: [
      "Morning Routine",
      "Night Routine",
      "Workout Routine",
      "Mask Day",
      "Skin Reset",
      "Travel Routine",
    ],
    upcomingEvents: [
      {
        dayLabel: "MON",
        title: "Mask Night Tonight",
        description: "Hydrating mask + barrier repair routine",
        time: "20:30",
      },
      {
        dayLabel: "WED",
        title: "Peeling Serum Schedule",
        description: "Low-strength exfoliation routine",
        time: "21:00",
      },
      {
        dayLabel: "SAT",
        title: "Skin Reset Tomorrow",
        description: "Gentle cleanse + recovery moisturizer",
        time: "19:30",
      },
    ],
    skincareEducation: {
      title: "Layering Basics for Better Results",
      description: "Apply from thinnest to thickest texture and finish with sunscreen every morning.",
      buttonLabel: "Read More",
    },
    weeklyCalendar: [
      { day: "Mon", routine: "Mask Day", status: "partial" },
      { day: "Tue", routine: "Hydration", status: "done" },
      { day: "Wed", routine: "Peeling Serum", status: "scheduled" },
      { day: "Thu", routine: "Barrier Repair", status: "missed" },
      { day: "Fri", routine: "Night Recovery", status: "scheduled" },
      { day: "Sat", routine: "Skin Reset", status: "scheduled" },
      { day: "Sun", routine: "Calm Routine", status: "scheduled" },
    ],
    skinMetrics: [
      { label: "Hydration", value: 76, unit: "%" },
      { label: "Acne Progress", value: 62, unit: "%" },
      { label: "Oil Control", value: 71, unit: "%" },
      { label: "Skin Mood", value: 4, unit: "/5" },
    ],
    quickActions: ["Start Routine", "Add Product", "Add Reminder", "View Calendar"],
    badges: ["7-Day Streak", "Mask Master", "Routine Builder"],
  };
};
