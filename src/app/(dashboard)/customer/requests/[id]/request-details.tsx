
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { SignOutButton } from "@/components/auth/sign-out-button";

import {
  customerService,
  type CollectionRequest,
  type CollectionRequestStatus,
} from "@/lib/customer-api";

import { paymentService } from "@/lib/payment-api";

const TIMELINE_STEPS: CollectionRequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

const STATUS_STYLES: Record<string, string> = {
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

function formatDate(value?: string) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatCurrency(value?: number) {
  if (value === undefined || value === null) {
    return "Not available";
  }

  return `৳${value.toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;
}

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

function Timeline({ request }: { request: CollectionRequest }) {
  const isTerminal =
    request.status === "REJECTED" ||
    request.status === "CANCELLED";

  const currentIndex = TIMELINE_STEPS.indexOf(request.status);

  const reachedIndex = isTerminal ? 0 : currentIndex;

  return (
    <div className="mt-6 space-y-0">
      {TIMELINE_STEPS.map((status, index) => {
        const completed = !isTerminal && index <= reachedIndex;
        const current = !isTerminal && index === reachedIndex;

        let date: string | undefined;

        if (status === "REQUESTED") {
          date = request.createdAt;
        } else if (status === "COLLECTED") {
          date = request.collectedAt;
        } else if (status === "COMPLETED") {
          date = request.completedAt;
        }

        return (
          <div key={status} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm ${
                  completed
                    ? "border-emerald-500 bg-emerald-500 text-slate-950"
                    : "border-slate-700 bg-slate-800 text-slate-500"
                }`}
              >
                {completed ? "✓" : index + 1}
              </div>

              {index !== TIMELINE_STEPS.length - 1 && (
                <div
                  className={`my-1 min-h-10 w-0.5 ${
                    completed && index < reachedIndex
                      ? "bg-emerald-500"
                      : "bg-slate-700"
                  }`}
                />
              )}
            </div>

            <div className="pb-8">
              <p
                className={`font-medium ${
                  current ? "text-emerald-400" : "text-slate-200"
                }`}
              >
                {formatStatus(status)}

                {current && (
                  <span className="ml-2 text-xs text-emerald-400">
                    Current
                  </span>
                )}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {date
                  ? formatDate(date)
                  : completed
                    ? "Completed"
                    : "Waiting for this stage"}
              </p>
            </div>
          </div>
        );
      })}

      {isTerminal && (
        <div className="flex gap-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-red-500 bg-red-500/10 text-red-400">
            !
          </div>

          <div>
            <p className="font-medium text-red-400">
              {formatStatus(request.status)}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {request.status === "REJECTED"
                ? request.rejectionReason || "Request was rejected."
                : request.cancellationReason ||
                  "Request was cancelled."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function RequestDetails({
  requestId,
}: {
  requestId: string;
}) {
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  const handleStripePayment = async () => {
    try {
      setPaymentLoading(true);
      setPaymentError("");

      const result =
        await paymentService.createStripeCheckout(requestId);

      if (!result.data?.checkoutUrl) {
        throw new Error("Stripe checkout URL was not returned.");
      }

      window.location.assign(result.data.checkoutUrl);
    } catch (err) {
      setPaymentError(
        err instanceof Error
          ? err.message
          : "Unable to start payment."
      );

      setPaymentLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadRequest = async () => {
      try {
        setLoading(true);
        setError("");

        const result =
          await customerService.getMyCollectionRequestById(requestId);

        if (active) {
          setRequest(result.data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load request details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadRequest();

    return () => {
      active = false;
    };
  }, [requestId]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        Loading request details...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-xl font-bold text-emerald-400">
              Smart Waste
            </h1>

            <p className="text-xs text-slate-400">
              Request Details
            </p>
          </div>

          <SignOutButton />
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <Link
          href="/customer/requests"
          className="text-sm text-slate-400 hover:text-emerald-400"
        >
          ← Back to My Requests
        </Link>

        {error || !request ? (
          <div className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-6">
            <h2 className="text-lg font-semibold text-red-400">
              Unable to Load Request
            </h2>

            <p className="mt-2 text-sm text-slate-300">
              {error || "Collection request not found."}
            </p>

            <Link
              href="/customer/requests"
              className="mt-5 inline-block text-sm text-emerald-400 hover:text-emerald-300"
            >
              Return to requests
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-8 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-400">
                  Request Number
                </p>

                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                  {request.requestNumber}
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  Submitted: {formatDate(request.createdAt)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <span
                  className={`rounded-full px-4 py-2 text-xs font-semibold ${
                    STATUS_STYLES[request.status] ||
                    "bg-slate-800 text-slate-300"
                  }`}
                >
                  {formatStatus(request.status)}
                </span>

                <span className="rounded-full bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300">
                  Payment: {request.paymentStatus}
                </span>
              </div>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                {/* Waste Items */}

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                  <h3 className="text-lg font-semibold">
                    Waste Items
                  </h3>

                  <div className="mt-5 space-y-5">
                    {request.items.map((item, index) => (
                      <div
                        key={`${item.categoryId}-${index}`}
                        className="flex flex-wrap gap-4 border-b border-slate-800 pb-5 last:border-0 last:pb-0"
                      >
                        {item.categorySnapshot.image && (
                          <img
                            src={item.categorySnapshot.image}
                            alt={item.categorySnapshot.name}
                            className="h-20 w-20 rounded-lg object-cover"
                          />
                        )}

                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold">
                            {item.categorySnapshot.name}
                          </h4>

                          <p className="mt-1 text-sm text-slate-400">
                            Estimated weight: {item.estimatedWeight} kg
                          </p>

                          {item.actualWeight !== undefined && (
                            <p className="mt-1 text-sm text-slate-400">
                              Actual weight: {item.actualWeight} kg
                            </p>
                          )}

                          <p className="mt-1 text-sm text-slate-400">
                            Price: {formatCurrency(item.savedPricePerKg)} / kg
                          </p>

                          {item.description && (
                            <p className="mt-2 text-sm text-slate-500">
                              {item.description}
                            </p>
                          )}

                          <p className="mt-2 font-semibold text-emerald-400">
                            {formatCurrency(
                              item.finalFee ?? item.estimatedFee
                            )}
                          </p>

                          {item.wasteImage && (
                            <a
                              href={item.wasteImage}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2 inline-block text-xs text-emerald-400 hover:underline"
                            >
                              View waste image
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pickup Information */}

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                  <h3 className="text-lg font-semibold">
                    Pickup Information
                  </h3>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-slate-500">
                        Service Area
                      </p>

                      <p className="mt-2 text-sm text-slate-200">
                        {request.cityOrArea}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Preferred Date
                      </p>

                      <p className="mt-2 text-sm text-slate-200">
                        {formatDate(request.preferredDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Preferred Time
                      </p>

                      <p className="mt-2 text-sm text-slate-200">
                        {request.preferredTimeSlot}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Confirmed Pickup Date
                      </p>

                      <p className="mt-2 text-sm text-slate-200">
                        {request.confirmedPickupDate
                          ? formatDate(request.confirmedPickupDate)
                          : "Not confirmed yet"}
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <p className="text-xs text-slate-500">
                        Pickup Address
                      </p>

                      <p className="mt-2 text-sm text-slate-200">
                        {request.pickupAddress}
                      </p>
                    </div>

                    {request.confirmedTimeSlot && (
                      <div>
                        <p className="text-xs text-slate-500">
                          Confirmed Time Slot
                        </p>

                        <p className="mt-2 text-sm text-slate-200">
                          {request.confirmedTimeSlot}
                        </p>
                      </div>
                    )}

                    {request.additionalInstructions && (
                      <div className="sm:col-span-2">
                        <p className="text-xs text-slate-500">
                          Additional Instructions
                        </p>

                        <p className="mt-2 text-sm text-slate-200">
                          {request.additionalInstructions}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Collection Notes and Proof */}

                {(request.collectionNotes ||
                  request.collectionProofImage) && (
                  <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                    <h3 className="text-lg font-semibold">
                      Collection Information
                    </h3>

                    {request.collectionNotes && (
                      <p className="mt-4 text-sm leading-6 text-slate-300">
                        {request.collectionNotes}
                      </p>
                    )}

                    {request.collectionProofImage && (
                      <div className="mt-5">
                        <p className="mb-3 text-sm text-slate-400">
                          Collection Proof
                        </p>

                        <a
                          href={request.collectionProofImage}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img
                            src={request.collectionProofImage}
                            alt="Collection proof"
                            className="max-h-80 rounded-lg object-contain"
                          />
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {/* Rejection / Cancellation */}

                {(request.rejectionReason ||
                  request.cancellationReason) && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6">
                    <h3 className="font-semibold text-red-400">
                      {request.status === "REJECTED"
                        ? "Rejection Reason"
                        : "Cancellation Reason"}
                    </h3>

                    <p className="mt-3 text-sm text-slate-300">
                      {request.rejectionReason ||
                        request.cancellationReason}
                    </p>
                  </div>
                )}
              </div>

              {/* Sidebar */}

              <div className="space-y-6">
                {/* Stripe Payment */}

                {request.status === "AWAITING_PAYMENT" &&
                  request.paymentStatus !== "PAID" && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6">
                      <h3 className="text-lg font-semibold text-emerald-400">
                        Complete Your Payment
                      </h3>

                      <p className="mt-2 text-sm text-slate-300">
                        Your waste collection has been completed.
                        Please complete the payment to continue.
                      </p>

                      <p className="mt-4 text-sm text-slate-400">
                        Amount to pay
                      </p>

                      <p className="mt-1 text-2xl font-bold text-white">
                        {formatCurrency(request.finalTotalFee)}
                      </p>

                      {paymentError && (
                        <p className="mt-3 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                          {paymentError}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleStripePayment}
                        disabled={paymentLoading}
                        className="mt-5 w-full rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {paymentLoading
                          ? "Redirecting to Stripe..."
                          : "Pay with Stripe"}
                      </button>

                      <p className="mt-3 text-center text-xs text-slate-400">
                        Secure Stripe Test Mode Checkout
                      </p>
                    </div>
                  )}

                {/* Fee Summary */}

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                  <h3 className="text-lg font-semibold">
                    Fee Summary
                  </h3>

                  <div className="mt-5 space-y-4">
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="text-slate-400">
                        Estimated Fee
                      </span>

                      <span>
                        {formatCurrency(request.estimatedTotalFee)}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3 text-sm">
                      <span className="text-slate-400">
                        Final Fee
                      </span>

                      <span className="font-semibold text-emerald-400">
                        {formatCurrency(request.finalTotalFee)}
                      </span>
                    </div>

                    <div className="border-t border-slate-800 pt-4">
                      <p className="text-xs text-slate-500">
                        Payment Status
                      </p>

                      <p className="mt-2 font-semibold">
                        {request.paymentStatus}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Request Timeline */}

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                  <h3 className="text-lg font-semibold">
                    Request Timeline
                  </h3>

                  <Timeline request={request} />
                </div>

                <Link
                  href="/customer/requests"
                  className="block rounded-lg border border-slate-700 px-4 py-3 text-center text-sm text-slate-300 transition hover:bg-slate-800"
                >
                  Back to All Requests
                </Link>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
