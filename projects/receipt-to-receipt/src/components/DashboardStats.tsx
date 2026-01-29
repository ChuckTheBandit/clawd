"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatCurrency } from "@/lib/utils";

interface DashboardStatsProps {
  thisMonthIncome: number;
  thisMonthExpenses: number;
  thisMonthProfit: number;
  lastMonthIncome: number;
  lastMonthExpenses: number;
  lastMonthProfit: number;
}

export function DashboardStats({
  thisMonthIncome,
  thisMonthExpenses,
  thisMonthProfit,
  lastMonthIncome,
  lastMonthExpenses,
  lastMonthProfit,
}: DashboardStatsProps) {
  const incomeChange = lastMonthIncome > 0
    ? ((thisMonthIncome - lastMonthIncome) / lastMonthIncome) * 100
    : 0;
  const profitChange = lastMonthProfit > 0
    ? ((thisMonthProfit - lastMonthProfit) / lastMonthProfit) * 100
    : 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {/* Income Card */}
      <div className="rounded-lg bg-white p-6 shadow">
        <p className="text-sm font-medium text-gray-500">This Month Income</p>
        <p className="mt-2 text-3xl font-bold text-emerald-600">
          {formatCurrency(thisMonthIncome)}
        </p>
        {lastMonthIncome > 0 && (
          <p className={`mt-1 text-sm ${incomeChange >= 0 ? "text-emerald-600" : "text-red-600"}`}>
            {incomeChange >= 0 ? "↑" : "↓"} {Math.abs(incomeChange).toFixed(1)}% from last month
          </p>
        )}
      </div>

      {/* Expenses Card */}
      <div className="rounded-lg bg-white p-6 shadow">
        <p className="text-sm font-medium text-gray-500">This Month Expenses</p>
        <p className="mt-2 text-3xl font-bold text-rose-600">
          {formatCurrency(thisMonthExpenses)}
        </p>
        {lastMonthExpenses > 0 && (
          <p className={`mt-1 text-sm ${thisMonthExpenses <= lastMonthExpenses ? "text-emerald-600" : "text-red-600"}`}>
            {thisMonthExpenses <= lastMonthExpenses ? "↓" : "↑"}{" "}
            {Math.abs(((thisMonthExpenses - lastMonthExpenses) / lastMonthExpenses) * 100).toFixed(1)}% from last month
          </p>
        )}
      </div>

      {/* Profit Card */}
      <div className="rounded-lg bg-white p-6 shadow">
        <p className="text-sm font-medium text-gray-500">This Month Profit</p>
        <p className={`mt-2 text-3xl font-bold ${thisMonthProfit >= 0 ? "text-emerald-600" : "text-red-600"}`}>
          {formatCurrency(thisMonthProfit)}
        </p>
        {lastMonthProfit !== 0 && (
          <p className={`mt-1 text-sm ${profitChange >= 0 ? "text-emerald-600" : "text-red-600"}`}>
            {profitChange >= 0 ? "↑" : "↓"} {Math.abs(profitChange).toFixed(1)}% from last month
          </p>
        )}
      </div>
    </div>
  );
}
