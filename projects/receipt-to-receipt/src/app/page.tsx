"use client";

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Zap, FileSpreadsheet, DollarSign } from "lucide-react";

export default function Home() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();

  // Redirect signed-in users to dashboard
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace("/dashboard");
    }
  }, [isLoaded, isSignedIn, router]);

  // Show loading while checking auth
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  // Only show landing page for non-authenticated users
  if (isSignedIn) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <header className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <nav className="flex items-center justify-between">
          <span className="text-2xl font-bold text-slate-900">Receipt-to-Receipt</span>
          <div className="flex gap-4">
            <Link
              href="/sign-in"
              className="rounded-lg px-4 py-2 text-slate-600 hover:text-slate-900"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
            >
              Get Started
            </Link>
          </div>
        </nav>

        <div className="mt-20 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-slate-900 sm:text-6xl">
            Track your profit.<br />
            <span className="text-emerald-600">Not your anxiety.</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-600 max-w-2xl mx-auto">
            The simple way to know: &quot;Did I make money this month?&quot; 
            No spreadsheets. No learning curve. Just 30 seconds a day.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link
              href="/sign-up"
              className="rounded-lg bg-emerald-600 px-8 py-4 text-lg font-semibold text-white shadow-lg hover:bg-emerald-700 flex items-center gap-2"
            >
              Start for Free <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-3">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100">
              <Zap className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="mt-6 text-xl font-semibold text-slate-900">
              30 Seconds a Day
            </h3>
            <p className="mt-2 text-slate-600">
              Tap &quot;I got paid&quot; → Tap &quot;I spent money&quot; → Done. 
              Your profit is calculated instantly.
            </p>
          </div>

          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100">
              <FileSpreadsheet className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="mt-6 text-xl font-semibold text-slate-900">
              Tax-Ready Exports
            </h3>
            <p className="mt-2 text-slate-600">
              One-click export to CSV or PDF. Your accountant will thank you.
            </p>
          </div>

          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100">
              <DollarSign className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="mt-6 text-xl font-semibold text-slate-900">
              No Subscription Fatigue
            </h3>
            <p className="mt-2 text-slate-600">
              Pay once for Pro, optional $12/year for cloud sync. 
              That&apos;s it. No hidden tiers.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-slate-900">
            Simple, transparent pricing
          </h2>
          <div className="mt-12 rounded-2xl bg-white p-8 shadow-xl ring-1 ring-slate-200">
            <div className="flex items-baseline justify-center gap-2">
              <span className="text-5xl font-bold text-slate-900">$49</span>
              <span className="text-slate-500">one-time</span>
            </div>
            <p className="mt-4 text-slate-600">
              Plus optional $12/year for cloud sync across devices
            </p>
            <ul className="mt-8 space-y-4 text-left">
              {[
                "Track income & expenses",
                "View monthly summaries",
                "Export to CSV",
                "Tax-ready PDF export",
                "Priority support",
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-3">
                  <svg
                    className="h-5 w-5 text-emerald-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span className="text-slate-700">{feature}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/sign-up"
              className="mt-8 block w-full rounded-lg bg-emerald-600 px-6 py-4 text-center text-lg font-semibold text-white hover:bg-emerald-700"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-slate-500">
            © 2026 Receipt-to-Receipt. Built by BrockBuilds.
          </p>
        </div>
      </footer>
    </div>
  );
}
