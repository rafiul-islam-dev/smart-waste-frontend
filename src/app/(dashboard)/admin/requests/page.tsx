
"use client";

import { useCallback, useEffect, useState } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { SignOutButton } from "@/components/auth/sign-out-button";

import {
  getAdminCollectionRequests,
  getAdminCollectionRequestById,
  approveCollectionRequest,
  rejectCollectionRequest,
  assignCollectionOperator,
  getOperators,
  type AdminCollectionRequest,
} from "@/lib/admin-api";

interface Operator {
  id: string;
  name: string;
  email: string;
  role: string;
}

const statuses = [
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

function statusColor(status: string) {
  const colors: Record<string, string> = {
    REQUESTED: "bg-yellow-500/15 text-yellow-400",
    APPROVED: "bg-blue-500/15 text-blue-400",
    REJECTED: "bg-red-500/15 text-red-400",
    SCHEDULED: "bg-purple-500/15 text-purple-400",
    COLLECTED: "bg-cyan-500/15 text-cyan-400",
    AWAITING_PAYMENT: "bg-orange-500/15 text-orange-400",
    PAID: "bg-green-500/15 text-green-400",
    COMPLETED: "bg-emerald-500/15 text-emerald-400",
    CANCELLED: "bg-gray-500/15 text-gray-400",
  };

  return colors[status] || "bg-gray-500/15 text-gray-300";
}

function AdminRequestsContent() {
  const [requests, setRequests] = useState<AdminCollectionRequest[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [selectedRequest, setSelectedRequest] =
    useState<AdminCollectionRequest | null>(null);

  const [selectedOperator, setSelectedOperator] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminCollectionRequests(
        page,
        10,
        search,
        status
      );

      setRequests(result.data);
      setTotalPages(result.pagination.totalPages || 1);
      setTotal(result.pagination.total);

      if (
        selectedRequest &&
        !result.data.some((item) => item._id === selectedRequest._id)
      ) {
        setSelectedRequest(null);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load requests"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status, selectedRequest]);

  const loadOperators = useCallback(async () => {
    try {
      const result = await getOperators(1, 50);
      setOperators(result.data || []);
    } catch (err) {
      console.error("Load operators error:", err);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    void loadOperators();
  }, [loadOperators]);

  const refreshData = async () => {
    await loadRequests();
    await loadOperators();
  };

  const handleViewDetails = async (id: string) => {
    try {
      setError("");
      setSuccess("");

      const request = await getAdminCollectionRequestById(id);

      setSelectedRequest(request);
      setSelectedOperator(request.assignedOperatorId || "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load request details"
      );
    }
  };

  const handleApprove = async () => {
    if (!selectedRequest) return;

    const confirmed = window.confirm(
      "Are you sure you want to approve this request?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      await approveCollectionRequest(selectedRequest._id);

      setSuccess("Collection request approved successfully.");

      await refreshData();

      const updated = await getAdminCollectionRequestById(
        selectedRequest._id
      );
      setSelectedRequest(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to approve request"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;

    const reason = window.prompt("Enter rejection reason:");

    if (!reason || !reason.trim()) return;

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      await rejectCollectionRequest(
        selectedRequest._id,
        reason.trim()
      );

      setSuccess("Collection request rejected successfully.");

      await refreshData();

      const updated = await getAdminCollectionRequestById(
        selectedRequest._id
      );
      setSelectedRequest(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to reject request"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignOperator = async () => {
    if (!selectedRequest || !selectedOperator) {
      setError("Please select an operator.");
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      await assignCollectionOperator(
        selectedRequest._id,
        selectedOperator
      );

      setSuccess("Operator assigned successfully.");

      await refreshData();

      const updated = await getAdminCollectionRequestById(
        selectedRequest._id
      );
      setSelectedRequest(updated);
      setSelectedOperator(updated.assignedOperatorId || "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to assign operator"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-BD", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-white sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Collection Requests
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Manage customer collection requests.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => void refreshData()}
              disabled={loading}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 disabled:opacity-50"
            >
              Refresh
            </button>
            <SignOutButton />
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-400">
            {success}
          </div>
        )}

        {/* Summary */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Total Collection Requests</p>
          <p className="mt-2 text-3xl font-bold">{total}</p>
        </div>

        {/* Search and Filter */}
        <section className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:flex-row">
          <input
            type="text"
            placeholder="Search request number, area or address..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-500"
          />

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-500"
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item === "ALL" ? "All Statuses" : item.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </section>

        {/* Request List */}
        <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
          <div className="border-b border-slate-800 p-5">
            <h2 className="font-semibold">All Requests</h2>
          </div>

          {loading ? (
            <div className="p-10 text-center text-slate-400">
              Loading collection requests...
            </div>
          ) : requests.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              No collection requests found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-950 text-slate-400">
                  <tr>
                    <th className="px-5 py-4">Request</th>
                    <th className="px-5 py-4">Customer ID</th>
                    <th className="px-5 py-4">Area</th>
                    <th className="px-5 py-4">Estimated Fee</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800">
                  {requests.map((request) => (
                    <tr key={request._id} className="hover:bg-slate-800/40">
                      <td className="px-5 py-4 font-medium">
                        {request.requestNumber}
                      </td>

                      <td className="px-5 py-4 text-slate-400">
                        {request.customerId}
                      </td>

                      <td className="px-5 py-4">
                        {request.cityOrArea}
                      </td>

                      <td className="px-5 py-4">
                        ৳{request.estimatedTotalFee.toLocaleString()}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor(request.status)}`}
                        >
                          {request.status.replaceAll("_", " ")}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-400">
                        {formatDate(request.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() =>
                            void handleViewDetails(request._id)
                          }
                          className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium hover:bg-emerald-500"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && requests.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 p-4">
              <p className="text-sm text-slate-400">
                Page {page} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Request Details */}
        {selectedRequest && (
          <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Request Details</h2>
                <p className="mt-1 text-sm text-slate-400">
                  {selectedRequest.requestNumber}
                </p>
              </div>

              <button
                onClick={() => setSelectedRequest(null)}
                className="rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800"
              >
                Close
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <p className="text-xs text-slate-400">Customer ID</p>
                <p className="mt-1 break-all text-sm">
                  {selectedRequest.customerId}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Area</p>
                <p className="mt-1 text-sm">
                  {selectedRequest.cityOrArea}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Pickup Address</p>
                <p className="mt-1 text-sm">
                  {selectedRequest.pickupAddress}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Preferred Date</p>
                <p className="mt-1 text-sm">
                  {formatDate(selectedRequest.preferredDate)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Preferred Time</p>
                <p className="mt-1 text-sm">
                  {selectedRequest.preferredTimeSlot}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Payment Status</p>
                <p className="mt-1 text-sm">
                  {selectedRequest.paymentStatus}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Estimated Total Fee</p>
                <p className="mt-1 text-sm font-semibold text-emerald-400">
                  ৳{selectedRequest.estimatedTotalFee.toLocaleString()}
                </p>
              </div>

              {selectedRequest.finalTotalFee !== undefined && (
                <div>
                  <p className="text-xs text-slate-400">Final Total Fee</p>
                  <p className="mt-1 text-sm font-semibold">
                    ৳{selectedRequest.finalTotalFee.toLocaleString()}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs text-slate-400">Current Status</p>
                <span
                  className={`mt-1 inline-block rounded-full px-3 py-1 text-xs ${statusColor(selectedRequest.status)}`}
                >
                  {selectedRequest.status.replaceAll("_", " ")}
                </span>
              </div>
            </div>

            {selectedRequest.additionalInstructions && (
              <div>
                <p className="text-xs text-slate-400">
                  Additional Instructions
                </p>
                <p className="mt-1 text-sm">
                  {selectedRequest.additionalInstructions}
                </p>
              </div>
            )}

            {/* Waste Items */}
            <div className="space-y-3">
              <h3 className="font-semibold">Waste Items</h3>

              {selectedRequest.items.map((item, index) => (
                <div
                  key={item._id || index}
                  className="rounded-lg border border-slate-800 bg-slate-950 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-medium">
                        {item.categorySnapshot.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Estimated Weight: {item.estimatedWeight} kg
                      </p>
                    </div>

                    <p className="font-semibold text-emerald-400">
                      ৳{item.estimatedFee.toLocaleString()}
                    </p>
                  </div>

                  {item.description && (
                    <p className="mt-2 text-sm text-slate-400">
                      {item.description}
                    </p>
                  )}

                  {item.wasteImage && (
                    <a
                      href={item.wasteImage}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-block text-sm text-emerald-400 underline"
                    >
                      View Waste Image
                    </a>
                  )}
                </div>
              ))}
            </div>

            {selectedRequest.rejectionReason && (
              <div className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400">
                Rejection Reason: {selectedRequest.rejectionReason}
              </div>
            )}

            {/* Admin Actions */}
            <div className="space-y-4 border-t border-slate-800 pt-5">
              <h3 className="font-semibold">Admin Actions</h3>

              {selectedRequest.status === "REQUESTED" && (
                <div className="flex flex-wrap gap-3">
                  <button
                    disabled={actionLoading}
                    onClick={() => void handleApprove()}
                    className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium hover:bg-emerald-500 disabled:opacity-50"
                  >
                    Approve Request
                  </button>

                  <button
                    disabled={actionLoading}
                    onClick={() => void handleReject()}
                    className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium hover:bg-red-500 disabled:opacity-50"
                  >
                    Reject Request
                  </button>
                </div>
              )}

              {selectedRequest.status === "APPROVED" && (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <select
                    value={selectedOperator}
                    onChange={(e) => setSelectedOperator(e.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  >
                    <option value="">Select an operator</option>

                    {operators.map((operator) => (
                      <option key={operator.id} value={operator.id}>
                        {operator.name} ({operator.email})
                      </option>
                    ))}
                  </select>

                  <button
                    disabled={actionLoading || !selectedOperator}
                    onClick={() => void handleAssignOperator()}
                    className="rounded-lg bg-emerald-600 px-5 py-3 text-sm font-medium hover:bg-emerald-500 disabled:opacity-50"
                  >
                    Assign Operator
                  </button>
                </div>
              )}

              {selectedRequest.assignedOperatorId && (
                <p className="text-sm text-slate-400">
                  Assigned Operator ID:{" "}
                  <span className="break-all text-white">
                    {selectedRequest.assignedOperatorId}
                  </span>
                </p>
              )}

              {actionLoading && (
                <p className="text-sm text-slate-400">
                  Processing action...
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default function AdminRequestsPage() {
  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <AdminRequestsContent />
    </AuthGuard>
  );
}
