"use client";

import { useUser } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ArrowUpCircle, ArrowDownCircle, Trash2 } from "lucide-react";

interface Transaction {
  id: string;
  type: "income" | "expense";
  amount: number;
  description: string;
  category: string;
  date: string;
  userId: string;
}

export function TransactionList({ onDelete }: { onDelete?: () => void }) {
  const { user } = useUser();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const loadTransactions = () => {
      const income = JSON.parse(localStorage.getItem("r2r_income") || "[]")
        .filter((i: any) => i.userId === user.id)
        .map((i: any) => ({
          id: i.id,
          type: "income" as const,
          amount: i.amount,
          description: i.description || i.clientName || "Income",
          category: i.clientName || "Income",
          date: i.date,
          userId: i.userId,
        }));

      const expenses = JSON.parse(localStorage.getItem("r2r_expenses") || "[]")
        .filter((e: any) => e.userId === user.id)
        .map((e: any) => ({
          id: e.id,
          type: "expense" as const,
          amount: e.amount,
          description: e.description || "",
          category: e.category,
          date: e.date,
          userId: e.userId,
        }));

      const all = [...income, ...expenses].sort((a, b) => 
        b.date.localeCompare(a.date)
      );
      setTransactions(all);
      setLoading(false);
    };

    loadTransactions();

    const handleUpdate = () => loadTransactions();
    window.addEventListener("incomeAdded", handleUpdate);
    window.addEventListener("expenseAdded", handleUpdate);

    return () => {
      window.removeEventListener("incomeAdded", handleUpdate);
      window.removeEventListener("expenseAdded", handleUpdate);
    };
  }, [user]);

  const handleDelete = (id: string, type: "income" | "expense") => {
    if (!confirm("Delete this transaction?")) return;

    const storageKey = type === "income" ? "r2r_income" : "r2r_expenses";
    const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");
    const filtered = existing.filter((t: any) => t.id !== id);
    localStorage.setItem(storageKey, JSON.stringify(filtered));

    setTransactions(prev => prev.filter(t => t.id !== id));
    onDelete?.();
  };

  if (!user) {
    return (
      <div className="text-center py-8 text-gray-500">
        Please sign in to view your transactions.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="animate-pulse flex items-center gap-4 p-4 bg-gray-100 rounded-lg">
            <div className="h-10 w-10 bg-gray-200 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-1/3" />
              <div className="h-3 bg-gray-200 rounded w-1/4" />
            </div>
            <div className="h-5 bg-gray-200 rounded w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="text-lg font-medium">No transactions yet</p>
        <p className="mt-1">Add your first income or expense to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((transaction) => (
        <div
          key={transaction.id}
          className={`flex items-center gap-4 p-4 bg-white rounded-lg shadow-sm border ${
            transaction.type === "income" ? "border-emerald-100" : "border-rose-100"
          }`}
        >
          <div
            className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${
              transaction.type === "income" ? "bg-emerald-100" : "bg-rose-100"
            }`}
          >
            {transaction.type === "income" ? (
              <ArrowUpCircle className="h-5 w-5 text-emerald-600" />
            ) : (
              <ArrowDownCircle className="h-5 w-5 text-rose-600" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-900 truncate">
              {transaction.description || transaction.category}
            </p>
            <p className="text-sm text-gray-500">
              {transaction.category} • {formatDate(transaction.date)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`font-semibold ${
                transaction.type === "income" ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {transaction.type === "income" ? "+" : "-"}
              {formatCurrency(transaction.amount)}
            </span>
            <button
              onClick={() => handleDelete(transaction.id, transaction.type)}
              className="p-2 text-gray-400 hover:text-red-500 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
