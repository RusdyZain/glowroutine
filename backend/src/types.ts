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

export type Store = {
  activities: Activity[];
  products: Product[];
};
