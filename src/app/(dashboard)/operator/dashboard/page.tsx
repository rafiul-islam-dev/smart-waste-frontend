
"use client";

import { useCallback, useEffect, useState } from "react";

import { AuthGuard } from "@/components/auth/auth-guard";
import { SignOutButton } from "@/components/auth/sign-out-button";

import {
  operatorService,
  type OperatorRequestItem,
} from "@/lib/operator-api";

const STATUS_STYLES: Record<string, string> = {
  APPROVED: "bg-blue-500/10 text-blue-400",
  SCHEDULED: "bg-purple-500/10 text-purple-400",
  COLLECTED: "bg-amber-500/10 text-amber-400",
  AWAITING_PAYMENT: "bg-orange-500/10 text-orange-400",
  PAID: "bg-green-500/10 text-green-400",
  COMPLETED: "bg-emerald-500/10 text-emerald-400",
  REQUESTED: "bg-slate-500/10 text-slate-300",
};

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

function formatDate(date?: string) {
  if (!date) return "Not scheduled";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(amount?: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(amount ?? 0);
}

function OperatorContent() {
  const [requests, setRequests] = useState<OperatorRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadRequests = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response =
        await operatorService.getMyAssignedRequests(1, 50);

      setRequests(response.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load assigned requests"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const totalRequests = requests.length;

  const pendingRequests = requests.filter((request) =>
    ["APPROVED", "REQUESTED"].includes(request.status)
  ).length;

  const scheduledRequests = requests.filter(
    (request) => request.status === "SCHEDULED"
  ).length;

  const collectedRequests = requests.filter(
    (request) => request.status === "COLLECTED"
  ).length;

  const completedRequests = requests.filter(
    (request) => request.status === "COMPLETED"
  ).length;

  const stats = [
    {
      title: "Total Assigned",
      value: totalRequests,
      color: "text-white",
    },
    {
      title: "Pending",
      value: pendingRequests,
      color: "text-amber-400",
    },
    {
      title: "Scheduled",
      value: scheduledRequests,
      color: "text-purple-400",
    },
    {
      title: "Collected",
      value: collectedRequests,
      color: "text-blue-400",
    },
    {
      title: "Completed",
      value: completedRequests,
      color: "text-emerald-400",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-white sm:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Operator Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Manage your assigned collection requests.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void loadRequests(true)}
              disabled={loading || refreshing}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium transition hover:bg-slate-800 disabled:opacity-50"
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>

            <SignOutButton />
          </div>
        </header>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}

            <button
              type="button"
              onClick={() => void loadRequests()}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        <section className="mt-8">
          <h2 className="mb-4 text-lg font-semibold">
            Collection Overview
          </h2>

          {loading ? (
            <p className="text-slate-400">Loading overview...</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {stats.map((stat) => (
                <div
                  key={stat.title}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                >
                  <p className="text-sm text-slate-400">
                    {stat.title}
                  </p>

                  <p className={`mt-3 text-3xl font-bold ${stat.color}`}>
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Assigned Collection Requests
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Your latest assigned collection jobs.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
              Loading assigned requests...
            </div>
          ) : requests.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
              <h3 className="text-lg font-semibold">
                No Assigned Requests
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                New collection requests will appear here when assigned
                by the administrator.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <article
                  key={request._id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        REQUEST NUMBER
                      </p>
                      <h3 className="mt-1 font-semibold text-white">
                        {request.requestNumber}
                      </h3>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        STATUS_STYLES[request.status] ??
                        "bg-slate-700 text-slate-300"
                      }`}
                    >
                      {formatStatus(request.status)}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <p className="text-slate-500">Pickup Location</p>
                      <p className="mt-1 text-slate-200">
                        {request.cityOrArea}
                      </p>
                      <p className="mt-1 text-slate-400">
                        {request.pickupAddress}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500">Pickup Date</p>
                      <p className="mt-1 text-slate-200">
                        {formatDate(
                          request.confirmedPickupDate ??
                          request.preferredDate
                        )}
                      </p>
                      <p className="mt-1 text-slate-400">
                        {request.confirmedTimeSlot ??
                          request.preferredTimeSlot}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500">Estimated Fee</p>
                      <p className="mt-1 font-semibold text-emerald-400">
                        {formatCurrency(request.estimatedTotalFee)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-800 pt-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Waste Categories
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {request.items.map((item, index) => (
                        <span
                          key={`${request._id}-${index}`}
                          className="rounded-lg bg-slate-800 px-3 py-2 text-xs text-slate-300"
                        >
                          {item.categorySnapshot.name} ·{" "}
                          {item.estimatedWeight} kg
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                    <span>
                      Payment: {formatStatus(request.paymentStatus)}
                    </span>
                    <span>
                      Created: {formatDate(request.createdAt)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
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
