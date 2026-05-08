export type ChecklistItem = {
  id: string;
  label: string;
  done: boolean;
};

export type Activity = {
  id: string;
  name: string;
  time: string;
  items: ChecklistItem[];
};

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  expiryDate?: string;
  notes?: string;
};

export type DashboardPayload = {
  greeting: string;
  subGreeting: string;
  summary: {
    todayCompletion: number;
    streakDays: number;
    completedRoutines: number;
    totalRoutines: number;
    consistency: number;
    productsExpiringSoon: number;
  };
  routineCategories: string[];
  upcomingEvents: Array<{
    dayLabel: string;
    title: string;
    description: string;
    time: string;
  }>;
  skincareEducation: {
    title: string;
    description: string;
    buttonLabel: string;
  };
  weeklyCalendar: Array<{
    day: string;
    routine: string;
    status: "done" | "partial" | "missed" | "scheduled";
  }>;
  skinMetrics: Array<{
    label: string;
    value: number;
    unit: string;
  }>;
  quickActions: string[];
  badges: string[];
  activities: Activity[];
  products: Product[];
};
