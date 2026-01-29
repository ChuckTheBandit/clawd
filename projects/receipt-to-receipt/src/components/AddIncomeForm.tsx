"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUser } from "@clerk/nextjs";

const incomeSchema = z.object({
  amount: z.coerce.number().min(1, "Amount must be at least $0.01"),
  clientName: z.string().optional(),
  description: z.string().optional(),
  date: z.string().min(1, "Date is required"),
});

type IncomeFormData = z.infer<typeof incomeSchema>;

export function AddIncomeForm({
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
    formState: { errors },
  } = useForm<IncomeFormData>({
    resolver: zodResolver(incomeSchema),
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
    },
  });

  const onSubmit = async (data: IncomeFormData) => {
    if (!user?.id) return;
    setIsSubmitting(true);
    try {
      // Mock submission - store in localStorage for demo
      const newIncome = {
        id: Date.now().toString(),
        userId: user.id,
        amount: Math.round(data.amount * 100),
        clientName: data.clientName || "",
        description: data.description || "",
        date: data.date,
        type: "income" as const,
      };
      
      const existing = JSON.parse(localStorage.getItem("r2r_income") || "[]");
      existing.push(newIncome);
      localStorage.setItem("r2r_income", JSON.stringify(existing));
      
      reset();
      onSuccess?.();
      window.dispatchEvent(new Event("incomeAdded"));
    } catch (error) {
      console.error("Failed to add income:", error);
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
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-lg font-semibold shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="0.00"
        />
        {errors.amount && (
          <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Client Name (optional)
        </label>
        <input
          type="text"
          {...register("clientName")}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="Client or source"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Date
        </label>
        <input
          type="date"
          {...register("date")}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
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
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="Any additional details..."
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-emerald-600 px-4 py-3 text-white font-semibold shadow hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50"
      >
        {isSubmitting ? "Adding..." : "Add Income"}
      </button>
    </form>
  );
}
