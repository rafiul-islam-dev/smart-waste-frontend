"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import {
  getDashboardPath,
  type AppRole,
} from "@/lib/auth-redirect";

interface AuthGuardProps {
  children: ReactNode;
  allowedRoles: AppRole[];
}

export function AuthGuard({
  children,
  allowedRoles,
}: AuthGuardProps) {
  const router = useRouter();

  const {
    data: session,
    isPending,
    error,
  } = authClient.useSession();

  const role = session?.user?.role;

  useEffect(() => {
    if (isPending) return;

    if (error || !session) {
      router.replace("/sign-in");
      return;
    }

    if (!role || !allowedRoles.includes(role as AppRole)) {
      router.replace(
        role ? getDashboardPath(role) : "/sign-in"
      );
    }
  }, [allowedRoles, error, isPending, role, router, session]);

  if (isPending || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <p className="text-slate-300">Checking authentication...</p>
      </div>
    );
  }

  if (!role || !allowedRoles.includes(role as AppRole)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <p className="text-slate-300">Redirecting...</p>
      </div>
    );
  }

  return <>{children}</>;
}