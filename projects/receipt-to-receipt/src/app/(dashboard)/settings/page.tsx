"use client";

import { useUser, UserButton } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CreditCard, Download, Trash2, Shield, LogOut } from "lucide-react";

export default function SettingsPage() {
  const { user, signOut } = useUser();
  const userData = useQuery(api.users.getByClerkId, user?.id ? { clerkId: user.id } : "skip");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Link href="/sign-in" className="text-emerald-600 hover:underline">
          Sign in
        </Link>
      </div>
    );
  }

  const handleExportData = async () => {
    // This would call an API to export all user data
    alert("Data export coming soon!");
  };

  const handleDeleteAccount = async () => {
    // This would call an API to delete the account
    alert("Account deletion coming soon!");
    setShowDeleteConfirm(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow sticky top-0 z-10">
        <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </Link>
            <span className="text-xl font-bold text-gray-900">Settings</span>
            <div className="ml-auto">
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Account Info */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Account</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-500">Email</label>
              <p className="font-medium text-gray-900">
                {user.primaryEmailAddress?.emailAddress}
              </p>
            </div>
            <div>
              <label className="text-sm text-gray-500">User ID</label>
              <p className="font-mono text-sm text-gray-600">{user.id}</p>
            </div>
            <div className="pt-4 border-t">
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        </div>

        {/* Subscription */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Subscription
          </h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600">
                {userData?.isPro ? (
                  <span className="text-emerald-600 font-medium">Pro Plan</span>
                ) : (
                  <span>Free Plan</span>
                )}
              </p>
              {userData?.isPro && userData?.proPurchasedAt && (
                <p className="text-sm text-gray-500 mt-1">
                  Purchased on {new Date(userData.proPurchasedAt).toLocaleDateString()}
                </p>
              )}
            </div>
            {!userData?.isPro && (
              <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">
                Upgrade to Pro
              </button>
            )}
          </div>
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">Cloud Sync</p>
                <p className="text-sm text-gray-500">
                  {userData?.hasCloudSync ? "Active" : "Not subscribed"}
                </p>
              </div>
              {userData?.hasCloudSync && userData?.cloudSyncExpiresAt && (
                <p className="text-sm text-gray-500">
                  Renews {new Date(userData.cloudSyncExpiresAt).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Data */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Data</h2>
          <div className="space-y-4">
            <button
              onClick={handleExportData}
              className="flex items-center gap-3 w-full p-3 text-left hover:bg-gray-50 rounded-lg transition-colors"
            >
              <Download className="h-5 w-5 text-gray-400" />
              <div>
                <p className="font-medium text-gray-900">Export your data</p>
                <p className="text-sm text-gray-500">
                  Download all your transactions as CSV
                </p>
              </div>
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-3 w-full p-3 text-left hover:bg-gray-50 rounded-lg transition-colors text-red-600"
            >
              <Trash2 className="h-5 w-5" />
              <div>
                <p className="font-medium">Delete account</p>
                <p className="text-sm text-red-500">
                  Permanently delete all your data
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-red-900 mb-2">Danger Zone</h2>
          <p className="text-sm text-red-700 mb-4">
            Once you delete your account, there is no going back. Please be certain.
          </p>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Delete Account?
            </h3>
            <p className="text-gray-600 mb-6">
              This will permanently delete all your data. This action cannot be
              undone.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
