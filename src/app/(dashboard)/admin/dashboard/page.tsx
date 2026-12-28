"use client";

import { AuthGuard } from "@/components/auth/auth-guard";
import { SignOutButton } from "@/components/auth/sign-out-button";

function AdminContent() {
  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <SignOutButton />
        </div>

        <p className="mt-4 text-slate-400">
          Admin authentication successful. Full dashboard
          functionality will be implemented later.
        </p>
      </div>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <AdminContent />
    </AuthGuard>
  );
}