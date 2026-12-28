"use client";

import { AuthGuard } from "@/components/auth/auth-guard";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { authClient } from "@/lib/auth-client";

const CUSTOMER_ONLY = ["CUSTOMER"] as const;

function CustomerDashboardContent() {
  const { data: session } = authClient.useSession();

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-xl font-bold text-emerald-400">
              Smart Waste
            </h1>
            <p className="text-xs text-slate-400">
              Customer Dashboard
            </p>
          </div>

          <SignOutButton />
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="text-3xl font-bold">
          Welcome, {session?.user.name}!
        </h2>

        <p className="mt-2 text-slate-400">
          Manage your waste collection requests from here.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">
              Total Requests
            </p>
            <p className="mt-3 text-3xl font-bold">0</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">
              Pending Requests
            </p>
            <p className="mt-3 text-3xl font-bold">0</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">
              Completed Collections
            </p>
            <p className="mt-3 text-3xl font-bold">0</p>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="text-lg font-semibold">
            Getting Started
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Your dashboard is ready. Collection request
            functionality will be added in a later stage.
          </p>
        </div>
      </section>
    </main>
  );
}

export default function CustomerDashboardPage() {
  return (
    <AuthGuard allowedRoles={[...CUSTOMER_ONLY]}>
      <CustomerDashboardContent />
    </AuthGuard>
  );
}