"use client";

import { useUser, UserButton } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  ArrowLeft,
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  Calendar,
} from "lucide-react";

type DateRange = "thisMonth" | "lastMonth" | "thisQuarter" | "thisYear" | "custom";

export default function ReportsPage() {
  const { user, isLoaded } = useUser();
  const [dateRange, setDateRange] = useState<DateRange>("thisMonth");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  const getDateRange = () => {
    const now = new Date();
    switch (dateRange) {
      case "thisMonth":
        return {
          start: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0],
          end: new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split("T")[0],
        };
      case "lastMonth":
        return {
          start: new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split("T")[0],
          end: new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split("T")[0],
        };
      case "thisQuarter":
        const quarter = Math.floor(now.getMonth() / 3);
        return {
          start: new Date(now.getFullYear(), quarter * 3, 1).toISOString().split("T")[0],
          end: new Date(now.getFullYear(), quarter * 3 + 3, 0).toISOString().split("T")[0],
        };
      case "thisYear":
        return {
          start: new Date(now.getFullYear(), 0, 1).toISOString().split("T")[0],
          end: now.toISOString().split("T")[0],
        };
      case "custom":
        return { start: customStart, end: customEnd };
      default:
        return { start: "", end: "" };
    }
  };

  const { start, end } = getDateRange();
  const clientBreakdown = useQuery(
    api.transactions.getClientBreakdown,
    user?.id && start && end ? { userId: user.id, startDate: start, endDate: end } : "skip"
  );
  const expenseBreakdown = useQuery(
    api.transactions.getExpenseBreakdown,
    user?.id && start && end ? { userId: user.id, startDate: start, endDate: end } : "skip"
  );
  const monthlyTrend = useQuery(
    api.transactions.getMonthlyTrend,
    user?.id ? { userId: user.id, months: 6 } : "skip"
  );
  const transactions = useQuery(
    api.transactions.getRecentTransactions,
    user?.id ? { userId: user.id, limit: 200 } : "skip"
  );

  const exportCSV = () => {
    if (!transactions) return;
    const headers = ["Date", "Type", "Description", "Category", "Amount"];
    const rows = transactions.map((t) => [
      t.date,
      t.type,
      `"${t.description.replace(/"/g, '""')}"`,
      t.category,
      t.type === "income" ? t.amount : -t.amount,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-to-receipt-${start}-${end}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isLoaded) {
    return <div className="p-8 text-center text-gray-500">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Link href="/sign-in" className="text-emerald-600 hover:underline">
          Sign in to view reports
        </Link>
      </div>
    );
  }

  const totalIncome = clientBreakdown?.reduce((sum, c) => sum + c.amount, 0) || 0;
  const totalExpenses = expenseBreakdown?.reduce((sum, e) => sum + e.amount, 0) || 0;
  const netProfit = totalIncome - totalExpenses;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5 text-gray-600" />
              </Link>
              <span className="text-xl font-bold text-gray-900">Reports</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={exportCSV}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </button>
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Date Range Selector */}
        <div className="mb-8 flex flex-wrap gap-4 items-center">
          <Calendar className="h-5 w-5 text-gray-500" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRange)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          >
            <option value="thisMonth">This Month</option>
            <option value="lastMonth">Last Month</option>
            <option value="thisQuarter">This Quarter</option>
            <option value="thisYear">This Year</option>
            <option value="custom">Custom Range</option>
          </select>
          {dateRange === "custom" && (
            <div className="flex gap-2">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
              <span className="self-center text-gray-500">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <TrendingUp className="h-5 w-5 text-emerald-600" />
              </div>
              <span className="text-gray-500">Income</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {formatCurrency(totalIncome)}
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-rose-100 rounded-lg">
                <TrendingDown className="h-5 w-5 text-rose-600" />
              </div>
              <span className="text-gray-500">Expenses</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {formatCurrency(totalExpenses)}
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`p-2 rounded-lg ${
                  netProfit >= 0 ? "bg-emerald-100" : "bg-rose-100"
                }`}
              >
                <DollarSign
                  className={`h-5 w-5 ${netProfit >= 0 ? "text-emerald-600" : "text-rose-600"}`}
                />
              </div>
              <span className="text-gray-500">Net Profit</span>
            </div>
            <p
              className={`text-3xl font-bold ${
                netProfit >= 0 ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {formatCurrency(netProfit)}
            </p>
          </div>
        </div>

        {/* Client & Expense Breakdown */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 mb-8">
          {/* Income by Client */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Income by Client
            </h3>
            {!clientBreakdown ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse h-12 bg-gray-100 rounded" />
                ))}
              </div>
            ) : clientBreakdown.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No income data</p>
            ) : (
              <div className="space-y-4">
                {clientBreakdown.map((item, i) => (
                  <div key={item.client}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-gray-900">
                        {item.client}
                      </span>
                      <span className="text-emerald-600 font-semibold">
                        {formatCurrency(item.amount)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-emerald-500 h-2 rounded-full transition-all"
                        style={{
                          width: `${(item.amount / totalIncome) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Expenses by Category */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Expenses by Category
            </h3>
            {!expenseBreakdown ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse h-12 bg-gray-100 rounded" />
                ))}
              </div>
            ) : expenseBreakdown.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No expense data</p>
            ) : (
              <div className="space-y-4">
                {expenseBreakdown.map((item) => (
                  <div key={item.category}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-gray-900">
                        {item.category}
                      </span>
                      <span className="text-rose-600 font-semibold">
                        {formatCurrency(item.amount)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-rose-500 h-2 rounded-full transition-all"
                        style={{
                          width: `${(item.amount / totalExpenses) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Monthly Trend Chart */}
        {monthlyTrend && monthlyTrend.length > 0 && (
          <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Monthly Trend
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">
                      Month
                    </th>
                    <th className="text-right py-3 px-4 text-gray-500 font-medium">
                      Income
                    </th>
                    <th className="text-right py-3 px-4 text-gray-500 font-medium">
                      Expenses
                    </th>
                    <th className="text-right py-3 px-4 text-gray-500 font-medium">
                      Profit
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyTrend.map((month) => (
                    <tr key={month.month} className="border-b last:border-0">
                      <td className="py-3 px-4 font-medium">{month.month}</td>
                      <td className="py-3 px-4 text-right text-emerald-600">
                        {formatCurrency(month.income)}
                      </td>
                      <td className="py-3 px-4 text-right text-rose-600">
                        {formatCurrency(month.expenses)}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-semibold ${
                          month.income - month.expenses >= 0
                            ? "text-emerald-600"
                            : "text-rose-600"
                        }`}
                      >
                        {formatCurrency(month.income - month.expenses)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* All Transactions */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            All Transactions ({start} - {end})
          </h3>
          {!transactions ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="animate-pulse h-16 bg-gray-100 rounded" />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No transactions in this period</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">
                      Date
                    </th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">
                      Description
                    </th>
                    <th className="text-left py-3 px-4 text-gray-500 font-medium">
                      Category
                    </th>
                    <th className="text-right py-3 px-4 text-gray-500 font-medium">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id} className="border-b last:border-0">
                      <td className="py-3 px-4 text-gray-600">
                        {formatDate(t.date)}
                      </td>
                      <td className="py-3 px-4 font-medium text-gray-900">
                        {t.description || t.category}
                      </td>
                      <td className="py-3 px-4 text-gray-600">{t.category}</td>
                      <td
                        className={`py-3 px-4 text-right font-semibold ${
                          t.type === "income" ? "text-emerald-600" : "text-rose-600"
                        }`}
                      >
                        {t.type === "income" ? "+" : "-"}
                        {formatCurrency(t.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
