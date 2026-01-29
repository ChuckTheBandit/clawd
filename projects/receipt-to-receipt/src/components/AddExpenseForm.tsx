"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUser } from "@clerk/nextjs";

const expenseSchema = z.object({
  amount: z.coerce.number().min(1, "Amount must be at least $0.01"),
  category: z.string().min(1, "Category is required"),
  description: z.string().optional(),
  date: z.string().min(1, "Date is required"),
});

type ExpenseFormData = z.infer<typeof expenseSchema>;

const CATEGORIES = [
  "Contractors",
  "Software",
  "Office",
  "Marketing",
  "Travel",
  "Tax",
  "Other",
];

export function AddExpenseForm({
  onSuccess,
}: {
  onSuccess?: () => void;
}) {
  const { user } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
      category: "Other",
    },
  });

  const onSubmit = async (data: ExpenseFormData) => {
    if (!user?.id) return;
    setIsSubmitting(true);
    try {
      const newExpense = {
        id: Date.now().toString(),
        userId: user.id,
        amount: Math.round(data.amount * 100),
        category: data.category,
        description: data.description || "",
        date: data.date,
        type: "expense" as const,
      };
      
      const existing = JSON.parse(localStorage.getItem("r2r_expenses") || "[]");
      existing.push(newExpense);
      localStorage.setItem("r2r_expenses", JSON.stringify(existing));
      
      reset();
      onSuccess?.();
      window.dispatchEvent(new Event("expenseAdded"));
    } catch (error) {
      console.error("Failed to add expense:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Amount
        </label>
        <input
          type="number"
          step="0.01"
          min="0.01"
          {...register("amount")}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-lg font-semibold shadow-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          placeholder="0.00"
        />
        {errors.amount && (
          <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Category
        </label>
        <select
          {...register("category")}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        {errors.category && (
          <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Date
        </label>
        <input
          type="date"
          {...register("date")}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
        />
        {errors.date && (
          <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Notes (optional)
        </label>
        <textarea
          {...register("description")}
          rows={2}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          placeholder="Any additional details..."
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-rose-600 px-4 py-3 text-white font-semibold shadow hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50"
      >
        {isSubmitting ? "Adding..." : "Add Expense"}
      </button>
    </form>
  );
}
