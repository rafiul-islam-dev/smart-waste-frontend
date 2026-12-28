
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import { AuthGuard } from "@/components/auth/auth-guard";
import { SignOutButton } from "@/components/auth/sign-out-button";
import {
  getAdminDashboardStats,
  type AdminDashboardStats,
} from "@/lib/admin-api";

const currencyFormatter = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
});

function getStatusColor(status: string) {
  switch (status) {
    case "COMPLETED":
      return "bg-emerald-500/10 text-emerald-400";
    case "REQUESTED":
      return "bg-amber-500/10 text-amber-400";
    case "REJECTED":
    case "CANCELLED":
      return "bg-red-500/10 text-red-400";
    case "PAID":
      return "bg-blue-500/10 text-blue-400";
    default:
      return "bg-slate-700 text-slate-300";
  }
}

function StatCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string | number;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{title}</p>
      <p className="mt-3 text-2xl font-bold text-white sm:text-3xl">
        {value}
      </p>
      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function AdminContent() {
  const [dashboard, setDashboard] =
    useState<AdminDashboardStats | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminDashboardStats();
      setDashboard(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const overview = dashboard?.overview;

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Monitor your waste collection platform.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void loadDashboard()}
              disabled={loading}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>

            <SignOutButton />
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadDashboard()}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {loading && !dashboard ? (
          <div className="flex min-h-64 items-center justify-center">
            <p className="text-slate-400">
              Loading dashboard statistics...
            </p>
          </div>
        ) : dashboard ? (
          <>
            {/* Overview cards */}
            <section className="mb-8">
              <h2 className="mb-4 text-lg font-semibold">
                Platform Overview
              </h2>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <StatCard
                  title="Total Customers"
                  value={overview?.totalCustomers ?? 0}
                  description="Registered customer accounts"
                />

                <StatCard
                  title="Total Operators"
                  value={overview?.totalOperators ?? 0}
                  description="Registered operator accounts"
                />

                <StatCard
                  title="Total Requests"
                  value={overview?.totalRequests ?? 0}
                  description="All collection requests"
                />

                <StatCard
                  title="Total Revenue"
                  value={currencyFormatter.format(
                    overview?.totalRevenue ?? 0
                  )}
                  description={`${overview?.successfulPayments ?? 0} successful payments`}
                />

                <StatCard
                  title="Pending Requests"
                  value={overview?.pendingRequests ?? 0}
                  description="Requests awaiting admin approval"
                />

                <StatCard
                  title="Completed Requests"
                  value={overview?.completedRequests ?? 0}
                  description="Successfully completed collections"
                />
              </div>
            </section>

            {/* Request status chart */}
            <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
              <div className="mb-6">
                <h2 className="text-lg font-semibold">
                  Collection Request Statistics
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Requests grouped by their current status.
                </p>
              </div>

              {dashboard.requestStatusCounts.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-400">
                  No request statistics available.
                </p>
              ) : (
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={dashboard.requestStatusCounts}
                      margin={{
                        top: 10,
                        right: 10,
                        left: -15,
                        bottom: 55,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#334155"
                      />

                      <XAxis
                        dataKey="status"
                        stroke="#94a3b8"
                        fontSize={11}
                        angle={-35}
                        textAnchor="end"
                        interval={0}
                      />

                      <YAxis
                        stroke="#94a3b8"
                        fontSize={12}
                        allowDecimals={false}
                      />

                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid #334155",
                          borderRadius: "8px",
                          color: "#fff",
                        }}
                      />

                      <Bar
                        dataKey="count"
                        name="Requests"
                        fill="#10b981"
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            {/* Recent requests */}
            <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
              <div className="border-b border-slate-800 p-5">
                <h2 className="text-lg font-semibold">
                  Recent Collection Requests
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  The latest 5 requests submitted by customers.
                </p>
              </div>

              {dashboard.recentRequests.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-400">
                  No collection requests found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="bg-slate-950 text-slate-400">
                      <tr>
                        <th className="px-5 py-4 font-medium">
                          Request ID
                        </th>
                        <th className="px-5 py-4 font-medium">
                          Area
                        </th>
                        <th className="px-5 py-4 font-medium">
                          Date
                        </th>
                        <th className="px-5 py-4 font-medium">
                          Amount
                        </th>
                        <th className="px-5 py-4 font-medium">
                          Status
                        </th>
                        <th className="px-5 py-4 font-medium">
                          Payment
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800">
                      {dashboard.recentRequests.map((request) => (
                        <tr
                          key={request._id}
                          className="hover:bg-slate-800/40"
                        >
                          <td className="px-5 py-4 font-medium text-white">
                            {request.requestNumber}
                          </td>

                          <td className="px-5 py-4 text-slate-300">
                            {request.cityOrArea}
                          </td>

                          <td className="px-5 py-4 text-slate-400">
                            {dateFormatter.format(
                              new Date(request.createdAt)
                            )}
                          </td>

                          <td className="px-5 py-4 text-slate-300">
                            {currencyFormatter.format(
                              request.finalTotalFee ??
                                request.estimatedTotalFee
                            )}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(request.status)}`}
                            >
                              {request.status}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(request.paymentStatus)}`}
                            >
                              {request.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : null}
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
