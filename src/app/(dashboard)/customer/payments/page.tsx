
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { AuthGuard } from "@/components/auth/auth-guard";
import { SignOutButton } from "@/components/auth/sign-out-button";
import {
  paymentService,
  type PaymentHistoryItem,
} from "@/lib/payment-api";

function PaymentHistoryContent() {
  const [payments, setPayments] = useState<PaymentHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await paymentService.getMyPaymentHistory(page, 10);

      setPayments(result.data);
      setTotalPages(result.pagination.totalPages || 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load payment history"
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  const formatDate = (date: string) =>
    new Date(date).toLocaleString();

  const getRequestNumber = (payment: PaymentHistoryItem) => {
    if (typeof payment.requestId === "object") {
      return payment.requestId.requestNumber;
    }

    return payment.requestId;
  };

  const statusStyle = (status: string) => {
    switch (status) {
      case "PAID":
        return "bg-emerald-500/10 text-emerald-400";
      case "FAILED":
        return "bg-red-500/10 text-red-400";
      default:
        return "bg-amber-500/10 text-amber-400";
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-emerald-400">
              CUSTOMER PORTAL
            </p>
            <h1 className="mt-2 text-3xl font-bold">
              Payment History
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              View all your collection request payments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/customer/dashboard"
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Dashboard
            </Link>
            <SignOutButton />
          </div>
        </header>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                Your Transactions
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Payment records from your collection requests.
              </p>
            </div>

            <button
              onClick={() => void loadPayments()}
              disabled={loading}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 disabled:opacity-50"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="py-16 text-center text-slate-400">
              Loading payment history...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-center">
              <p className="text-red-400">{error}</p>
              <button
                onClick={() => void loadPayments()}
                className="mt-3 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white"
              >
                Try Again
              </button>
            </div>
          ) : payments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 py-16 text-center">
              <h3 className="text-lg font-semibold">
                No payments yet
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                Your payment transactions will appear here.
              </p>
              <Link
                href="/customer/requests"
                className="mt-5 inline-block rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                View Requests
              </Link>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="px-4 py-4 font-medium">Request</th>
                      <th className="px-4 py-4 font-medium">Gateway</th>
                      <th className="px-4 py-4 font-medium">Transaction ID</th>
                      <th className="px-4 py-4 font-medium">Amount</th>
                      <th className="px-4 py-4 font-medium">Status</th>
                      <th className="px-4 py-4 font-medium">Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {payments.map((payment) => (
                      <tr
                        key={payment._id}
                        className="border-b border-slate-800/70 last:border-0 hover:bg-slate-800/30"
                      >
                        <td className="px-4 py-4 font-medium text-white">
                          {getRequestNumber(payment)}
                        </td>

                        <td className="px-4 py-4 text-slate-300">
                          {payment.gateway}
                        </td>

                        <td className="max-w-[220px] truncate px-4 py-4 font-mono text-xs text-slate-400">
                          {payment.transactionId}
                        </td>

                        <td className="px-4 py-4 font-semibold text-white">
                          {payment.currency}{" "}
                          {payment.amount.toFixed(2)}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(payment.status)}`}
                          >
                            {payment.status}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-slate-400">
                          {formatDate(payment.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-5">
                <p className="text-sm text-slate-400">
                  Page {page} of {totalPages}
                </p>

                <div className="flex gap-2">
                  <button
                    disabled={page <= 1 || loading}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    disabled={page >= totalPages || loading}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default function CustomerPaymentHistoryPage() {
  return (
    <AuthGuard allowedRoles={["CUSTOMER"]}>
      <PaymentHistoryContent />
    </AuthGuard>
  );
}
