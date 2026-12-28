
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { AuthGuard } from "@/components/auth/auth-guard";
import { SignOutButton } from "@/components/auth/sign-out-button";

import {
  customerService,
  type CollectionRequest,
  type CollectionRequestStatus,
} from "@/lib/customer-api";

const CUSTOMER_ONLY = ["CUSTOMER"] as const;

const STATUS_OPTIONS = [
  "ALL",
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];

const statusStyles: Record<string, string> = {
  REQUESTED: "bg-yellow-500/10 text-yellow-400",
  APPROVED: "bg-blue-500/10 text-blue-400",
  REJECTED: "bg-red-500/10 text-red-400",
  SCHEDULED: "bg-purple-500/10 text-purple-400",
  COLLECTED: "bg-cyan-500/10 text-cyan-400",
  AWAITING_PAYMENT: "bg-orange-500/10 text-orange-400",
  PAID: "bg-emerald-500/10 text-emerald-400",
  COMPLETED: "bg-green-500/10 text-green-400",
  CANCELLED: "bg-slate-500/10 text-slate-400",
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(amount: number) {
  return `৳${amount.toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;
}

function CustomerRequestsContent() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [cancellingId, setCancellingId] = useState("");

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await customerService.getMyCollectionRequests(
        page,
        10,
        status
      );

      setRequests(result.data || []);
      setTotalPages(result.pagination?.totalPages || 1);
      setTotal(result.pagination?.total || 0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load your collection requests."
      );
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  const handleCancel = async (request: CollectionRequest) => {
    const reason = window.prompt(
      `Why do you want to cancel request ${request.requestNumber}?`
    );

    if (reason === null) return;

    if (!reason.trim()) {
      setError("Cancellation reason is required.");
      return;
    }

    try {
      setCancellingId(request._id);
      setError("");
      setSuccess("");

      await customerService.cancelCollectionRequest(
        request._id,
        reason.trim()
      );

      setSuccess("Collection request cancelled successfully.");
      await fetchRequests();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to cancel collection request."
      );
    } finally {
      setCancellingId("");
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-xl font-bold text-emerald-400">
              Smart Waste
            </h1>
            <p className="text-xs text-slate-400">
              My Collection Requests
            </p>
          </div>

          <SignOutButton />
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">
              My Collection Requests
            </h2>
            <p className="mt-2 text-slate-400">
              Track and manage your waste collection requests.
            </p>
          </div>

          <Link
            href="/customer/requests/new"
            className="rounded-lg bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            + New Request
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Total Requests</p>
            <p className="mt-2 text-3xl font-bold">{total}</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Current Page</p>
            <p className="mt-2 text-3xl font-bold">
              {page} / {totalPages}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <label
              htmlFor="status-filter"
              className="mb-2 block text-sm text-slate-400"
            >
              Filter by status
            </label>

            <select
              id="status-filter"
              value={status}
              onChange={(event) => handleStatusChange(event.target.value)}
              className="min-w-52 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={fetchRequests}
            disabled={loading}
            className="rounded-lg border border-slate-700 px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {error && (
          <div className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            {success}
          </div>
        )}

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
          {loading ? (
            <div className="p-12 text-center text-slate-400">
              Loading your requests...
            </div>
          ) : requests.length === 0 ? (
            <div className="p-12 text-center">
              <h3 className="text-lg font-semibold">
                No collection requests found
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                You have not submitted any requests matching this filter.
              </p>

              <Link
                href="/customer/requests/new"
                className="mt-5 inline-block rounded-lg bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Create Your First Request
              </Link>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="border-b border-slate-800 bg-slate-800/50 text-slate-400">
                    <tr>
                      <th className="px-5 py-4">Request Number</th>
                      <th className="px-5 py-4">Pickup Date</th>
                      <th className="px-5 py-4">Area</th>
                      <th className="px-5 py-4">Estimated Fee</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Payment</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-800">
                    {requests.map((request) => {
                      const canCancel =
                        request.status === "REQUESTED" ||
                        request.status === "APPROVED";

                      return (
                        <tr
                          key={request._id}
                          className="transition hover:bg-slate-800/40"
                        >
                          <td className="px-5 py-4 font-medium">
                            {request.requestNumber}
                          </td>

                          <td className="px-5 py-4 text-slate-300">
                            {formatDate(request.preferredDate)}
                          </td>

                          <td className="px-5 py-4 text-slate-300">
                            {request.cityOrArea}
                          </td>

                          <td className="px-5 py-4 font-medium text-emerald-400">
                            {formatCurrency(request.estimatedTotalFee)}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${
                                statusStyles[request.status] ||
                                "bg-slate-700 text-slate-300"
                              }`}
                            >
                              {request.status.replaceAll("_", " ")}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-slate-300">
                            {request.paymentStatus}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <Link
                                href={`/customer/requests/${request._id}`}
                                className="font-medium text-emerald-400 hover:text-emerald-300"
                              >
                                Details
                              </Link>

                              {canCancel && (
                                <button
                                  type="button"
                                  onClick={() => handleCancel(request)}
                                  disabled={cancellingId === request._id}
                                  className="text-red-400 hover:text-red-300 disabled:opacity-50"
                                >
                                  {cancellingId === request._id
                                    ? "Cancelling..."
                                    : "Cancel"}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 px-5 py-4">
                <p className="text-sm text-slate-400">
                  Page {page} of {totalPages} · {total} total requests
                </p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((previous) => previous - 1)}
                    disabled={page <= 1 || loading}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => setPage((previous) => previous + 1)}
                    disabled={page >= totalPages || loading}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="mt-6">
          <Link
            href="/customer/dashboard"
            className="text-sm text-slate-400 hover:text-emerald-400"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function CustomerRequestsPage() {
  return (
    <AuthGuard allowedRoles={[...CUSTOMER_ONLY]}>
      <CustomerRequestsContent />
    </AuthGuard>
  );
}
