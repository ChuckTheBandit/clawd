"use client";

import { useUser, UserButton } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import { AddIncomeForm } from "@/components/AddIncomeForm";
import { AddExpenseForm } from "@/components/AddExpenseForm";
import { TransactionList } from "@/components/TransactionList";
import { formatCurrency } from "@/lib/utils";
import {
  ArrowUpCircle,
  ArrowDownCircle,
  BarChart3,
  Settings,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { user, isLoaded } = useUser();
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [thisMonth, setThisMonth] = useState({ income: 0, expenses: 0, profit: 0 });
  const [lastMonth, setLastMonth] = useState({ income: 0, expenses: 0, profit: 0 });
  const [ytdData, setYtdData] = useState({ income: 0, expenses: 0, profit: 0 });

  useEffect(() => {
    if (!user) return;

    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    const yearStart = new Date(now.getFullYear(), 0, 1);

    const loadData = () => {
      const income = JSON.parse(localStorage.getItem("r2r_income") || "[]")
        .filter((i: any) => i.userId === user.id);
      const expenses = JSON.parse(localStorage.getItem("r2r_expenses") || "[]")
        .filter((e: any) => e.userId === user.id);

      // This month
      const thisMIncome = income.filter((i: any) => {
        const d = new Date(i.date);
        return d >= thisMonthStart && d <= thisMonthEnd;
      }).reduce((sum: number, i: any) => sum + i.amount, 0);
      const thisMExpenses = expenses.filter((e: any) => {
        const d = new Date(e.date);
        return d >= thisMonthStart && d <= thisMonthEnd;
      }).reduce((sum: number, e: any) => sum + e.amount, 0);
      setThisMonth({ income: thisMIncome, expenses: thisMExpenses, profit: thisMIncome - thisMExpenses });

      // Last month
      const lastMIncome = income.filter((i: any) => {
        const d = new Date(i.date);
        return d >= lastMonthStart && d <= lastMonthEnd;
      }).reduce((sum: number, i: any) => sum + i.amount, 0);
      const lastMExpenses = expenses.filter((e: any) => {
        const d = new Date(e.date);
        return d >= lastMonthStart && d <= lastMonthEnd;
      }).reduce((sum: number, e: any) => sum + e.amount, 0);
      setLastMonth({ income: lastMIncome, expenses: lastMExpenses, profit: lastMIncome - lastMExpenses });

      // YTD
      const ytdIncome = income.filter((i: any) => {
        const d = new Date(i.date);
        return d >= yearStart;
      }).reduce((sum: number, i: any) => sum + i.amount, 0);
      const ytdExpenses = expenses.filter((e: any) => {
        const d = new Date(e.date);
        return d >= yearStart;
      }).reduce((sum: number, e: any) => sum + e.amount, 0);
      setYtdData({ income: ytdIncome, expenses: ytdExpenses, profit: ytdIncome - ytdExpenses });
    };

    loadData();
    window.addEventListener("incomeAdded", loadData);
    window.addEventListener("expenseAdded", loadData);

    return () => {
      window.removeEventListener("incomeAdded", loadData);
      window.removeEventListener("expenseAdded", loadData);
    };
  }, [user]);

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Please sign in</h1>
          <Link href="/sign-in" className="mt-4 text-emerald-600 hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  const incomeChange = lastMonth.income > 0
    ? ((thisMonth.income - lastMonth.income) / lastMonth.income) * 100
    : 0;
  const profitChange = lastMonth.profit > 0
    ? ((thisMonth.profit - lastMonth.profit) / lastMonth.profit) * 100
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-gray-900">Receipt-to-Receipt</span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/reports"
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Reports"
              >
                <BarChart3 className="h-5 w-5" />
              </Link>
              <Link
                href="/settings"
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Settings"
              >
                <Settings className="h-5 w-5" />
              </Link>
              <div className="ml-2">
                <UserButton afterSignOutUrl="/" />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-500">This Month Income</p>
            <p className="mt-2 text-3xl font-bold text-emerald-600">
              {formatCurrency(thisMonth.income)}
            </p>
            {lastMonth.income > 0 && (
              <p className={`mt-1 text-sm ${incomeChange >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                {incomeChange >= 0 ? "↑" : "↓"} {Math.abs(incomeChange).toFixed(1)}% from last month
              </p>
            )}
          </div>

          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-500">This Month Expenses</p>
            <p className="mt-2 text-3xl font-bold text-rose-600">
              {formatCurrency(thisMonth.expenses)}
            </p>
            {lastMonth.expenses > 0 && (
              <p className={`mt-1 text-sm ${thisMonth.expenses <= lastMonth.expenses ? "text-emerald-600" : "text-red-600"}`}>
                {thisMonth.expenses <= lastMonth.expenses ? "↓" : "↑"}{" "}
                {Math.abs(((thisMonth.expenses - lastMonth.expenses) / lastMonth.expenses) * 100).toFixed(1)}% from last month
              </p>
            )}
          </div>

          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-500">This Month Profit</p>
            <p className={`mt-2 text-3xl font-bold ${thisMonth.profit >= 0 ? "text-emerald-600" : "text-red-600"}`}>
              {formatCurrency(thisMonth.profit)}
            </p>
            {lastMonth.profit !== 0 && (
              <p className={`mt-1 text-sm ${profitChange >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                {profitChange >= 0 ? "↑" : "↓"} {Math.abs(profitChange).toFixed(1)}% from last month
              </p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            onClick={() => setShowIncomeModal(true)}
            className="flex items-center justify-center gap-3 rounded-xl bg-emerald-600 p-6 text-white shadow-md hover:bg-emerald-700 transition-all hover:shadow-lg"
          >
            <ArrowUpCircle className="h-8 w-8" />
            <div className="text-left">
              <p className="text-lg font-semibold">Add Income</p>
              <p className="text-sm text-emerald-100">Record a payment received</p>
            </div>
          </button>
          <button
            onClick={() => setShowExpenseModal(true)}
            className="flex items-center justify-center gap-3 rounded-xl bg-rose-600 p-6 text-white shadow-md hover:bg-rose-700 transition-all hover:shadow-lg"
          >
            <ArrowDownCircle className="h-8 w-8" />
            <div className="text-left">
              <p className="text-lg font-semibold">Add Expense</p>
              <p className="text-sm text-rose-100">Record a payment made</p>
            </div>
          </button>
        </div>

        {/* YTD Summary */}
        {(ytdData.income > 0 || ytdData.expenses > 0) && (
          <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Year to Date</h2>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-500">Total Income</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {formatCurrency(ytdData.income)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Expenses</p>
                <p className="text-2xl font-bold text-rose-600">
                  {formatCurrency(ytdData.expenses)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Net Profit</p>
                <p className={`text-2xl font-bold ${ytdData.profit >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  {formatCurrency(ytdData.profit)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Recent Transactions */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Transactions</h2>
            <Link
              href="/reports"
              className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1 font-medium"
            >
              View all <BarChart3 className="h-4 w-4" />
            </Link>
          </div>
          <TransactionList onDelete={() => {}} />
        </div>
      </main>

      {/* Income Modal */}
      {showIncomeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Add Income</h2>
              <button
                onClick={() => setShowIncomeModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            <AddIncomeForm onSuccess={() => setShowIncomeModal(false)} />
          </div>
        </div>
      )}

      {/* Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Add Expense</h2>
              <button
                onClick={() => setShowExpenseModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            <AddExpenseForm onSuccess={() => setShowExpenseModal(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
