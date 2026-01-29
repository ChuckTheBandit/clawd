// This is a stub file for development.
// Run `npx convex dev` to generate the real types.

export type Id<T extends string = string> = string & { __id: T };

export type Doc<T extends GenericDoc = GenericDoc> = Omit<T, "_id"> & {
  _id: Id<T>;
};

export interface GenericDoc {
  _id: Id;
  [key: string]: any;
}

export interface DataModel {
  users: User;
  income: Income;
  expenses: Expenses;
  customCategories: CustomCategory;
  payments: Payment;
}

export interface User {
  clerkId: string;
  email: string;
  isPro: boolean;
  proPurchasedAt?: number;
  hasCloudSync: boolean;
  cloudSyncExpiresAt?: number;
}

export interface Income {
  userId: string;
  amount: number;
  clientName?: string;
  description?: string;
  date: string;
}

export interface Expenses {
  userId: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
}

export interface CustomCategory {
  userId: string;
  name: string;
  type: "income" | "expense";
}

export interface Payment {
  userId: string;
  stripePaymentId: string;
  amount: number;
  currency: string;
  status: string;
  type: "one_time" | "subscription";
  createdAt: number;
}
