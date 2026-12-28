"use client";

import { AuthGuard } from "@/components/auth/auth-guard";
import { SignOutButton } from "@/components/auth/sign-out-button";

function OperatorContent() {
  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Operator Dashboard</h1>
          <SignOutButton />
        </div>

        <p className="mt-4 text-slate-400">
          Operator authentication successful. Assigned
          collection functionality will be implemented later.
        </p>
      </div>
    </main>
  );
}

export default function OperatorDashboardPage() {
  return (
    <AuthGuard allowedRoles={["OPERATOR"]}>
      <OperatorContent />
    </AuthGuard>
  );
}