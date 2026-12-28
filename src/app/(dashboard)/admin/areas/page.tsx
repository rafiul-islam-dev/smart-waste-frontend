
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import {
  serviceAreaService,
  type ServiceArea,
  type ServiceAreaPayload,
} from "@/services/service-area.service";

const initialForm: ServiceAreaPayload = {
  name: "",
  city: "",
  description: "",
  isActive: true,
};

export default function AdminAreasPage() {
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<ServiceArea | null>(null);
  const [form, setForm] = useState<ServiceAreaPayload>(initialForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchAreas = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params: {
        page: number;
        limit: number;
        search?: string;
        isActive?: boolean;
      } = {
        page,
        limit: 10,
      };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (statusFilter !== "all") {
        params.isActive = statusFilter === "active";
      }

      const result = await serviceAreaService.getAdminAreas(params);

      setAreas(result.data);
      setTotal(result.pagination.total);
      setTotalPages(Math.max(1, result.pagination.totalPages));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load service areas."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchAreas();
    }, 300);

    return () => clearTimeout(timeout);
  }, [fetchAreas]);

  const openCreateModal = () => {
    setEditingArea(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setIsModalOpen(true);
  };

  const openEditModal = (area: ServiceArea) => {
    setEditingArea(area);
    setForm({
      name: area.name,
      city: area.city,
      description: area.description || "",
      isActive: area.isActive,
    });
    setError("");
    setSuccess("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingArea(null);
    setForm(initialForm);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const city = form.city.trim();
    const description = form.description?.trim() || "";

    if (name.length < 2 || name.length > 100) {
      setError("Area name must be 2–100 characters.");
      return;
    }

    if (city.length < 2 || city.length > 100) {
      setError("City name must be 2–100 characters.");
      return;
    }

    if (description.length > 500) {
      setError("Description cannot exceed 500 characters.");
      return;
    }

    try {
      setSaving(true);

      const payload: ServiceAreaPayload = {
        name,
        city,
        description,
        isActive: form.isActive,
      };

      if (editingArea) {
        await serviceAreaService.updateArea(editingArea._id, payload);
        setSuccess("Service area updated successfully.");
      } else {
        await serviceAreaService.createArea(payload);
        setSuccess("Service area created successfully.");
      }

      setIsModalOpen(false);
      setEditingArea(null);
      setForm(initialForm);

      if (!editingArea) {
        setPage(1);
      }

      await fetchAreas();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save service area."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (area: ServiceArea) => {
    const nextStatus = !area.isActive;

    try {
      setError("");
      setSuccess("");

      await serviceAreaService.updateStatus(area._id, nextStatus);

      setSuccess(
        nextStatus
          ? "Service area activated successfully."
          : "Service area deactivated successfully."
      );

      await fetchAreas();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update service area status."
      );
    }
  };

  const handleDelete = async (area: ServiceArea) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${area.name}" in ${area.city}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const result = await serviceAreaService.deleteArea(area._id);

      setSuccess(result.message || "Service area deleted successfully.");

      await fetchAreas();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete service area."
      );
    }
  };

  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                Service Area Management
              </h1>
              <p className="mt-2 text-sm text-slate-400">
                Manage your waste collection service areas.
              </p>
            </div>

            <button
              onClick={openCreateModal}
              className="rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
            >
              + Add Service Area
            </button>
          </div>

          {error && !isModalOpen && (
            <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              {success}
            </div>
          )}

          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">Total Service Areas</p>
              <p className="mt-2 text-3xl font-bold">{total}</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">Current Page</p>
              <p className="mt-2 text-3xl font-bold">
                {page} <span className="text-lg text-slate-500">/ {totalPages}</span>
              </p>
            </div>
          </div>

          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search area, city or description..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
            />

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
            {loading ? (
              <div className="flex min-h-52 items-center justify-center">
                <p className="text-sm text-slate-400">
                  Loading service areas...
                </p>
              </div>
            ) : areas.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <h3 className="text-lg font-semibold">
                  No service areas found
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Create a new service area or change your search filters.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="border-b border-slate-800 bg-slate-950/70 text-xs uppercase text-slate-400">
                      <tr>
                        <th className="px-5 py-4">Service Area</th>
                        <th className="px-5 py-4">City</th>
                        <th className="px-5 py-4">Description</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800">
                      {areas.map((area) => (
                        <tr key={area._id} className="hover:bg-slate-800/40">
                          <td className="px-5 py-4 font-medium text-white">
                            {area.name}
                          </td>

                          <td className="px-5 py-4 text-slate-300">
                            {area.city}
                          </td>

                          <td className="max-w-xs truncate px-5 py-4 text-slate-400">
                            {area.description || "—"}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${
                                area.isActive
                                  ? "bg-emerald-500/10 text-emerald-400"
                                  : "bg-amber-500/10 text-amber-400"
                              }`}
                            >
                              {area.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => openEditModal(area)}
                                className="font-medium text-sky-400 hover:text-sky-300"
                              >
                                Edit
                              </button>

                              <button
                                onClick={() => handleStatusChange(area)}
                                className="font-medium text-amber-400 hover:text-amber-300"
                              >
                                {area.isActive ? "Deactivate" : "Activate"}
                              </button>

                              <button
                                onClick={() => handleDelete(area)}
                                className="font-medium text-red-400 hover:text-red-300"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-400">
                    Showing {areas.length} of {total} service areas
                  </p>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                      disabled={page <= 1}
                      className="rounded-lg border border-slate-700 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <span className="text-sm text-slate-400">
                      {page} / {totalPages}
                    </span>

                    <button
                      onClick={() =>
                        setPage((current) =>
                          Math.min(totalPages, current + 1)
                        )
                      }
                      disabled={page >= totalPages}
                      className="rounded-lg border border-slate-700 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
            <div className="my-8 w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">
                    {editingArea ? "Edit Service Area" : "Create Service Area"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Enter service area information below.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="text-xl text-slate-400 hover:text-white disabled:opacity-50"
                  aria-label="Close modal"
                >
                  ×
                </button>
              </div>

              {error && (
                <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="areaName"
                    className="mb-2 block text-sm font-medium text-slate-200"
                  >
                    Area Name
                  </label>

                  <input
                    id="areaName"
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                    required
                    minLength={2}
                    maxLength={100}
                    placeholder="e.g. Dhanmondi"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="areaCity"
                    className="mb-2 block text-sm font-medium text-slate-200"
                  >
                    City
                  </label>

                  <input
                    id="areaCity"
                    value={form.city}
                    onChange={(event) =>
                      setForm({ ...form, city: event.target.value })
                    }
                    required
                    minLength={2}
                    maxLength={100}
                    placeholder="e.g. Dhaka"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="areaDescription"
                    className="mb-2 block text-sm font-medium text-slate-200"
                  >
                    Description (Optional)
                  </label>

                  <textarea
                    id="areaDescription"
                    value={form.description || ""}
                    onChange={(event) =>
                      setForm({ ...form, description: event.target.value })
                    }
                    rows={3}
                    maxLength={500}
                    placeholder="Describe this service area..."
                    className="w-full resize-y rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="rounded-lg border border-slate-700 bg-slate-950 p-4">
                  <label className="flex cursor-pointer items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-white">
                        Service Area Status
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Inactive areas won't be available for new requests.
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          isActive: event.target.checked,
                        })
                      }
                      className="h-5 w-5 accent-emerald-500"
                    />
                  </label>

                  <p
                    className={`mt-3 text-xs font-medium ${
                      form.isActive ? "text-emerald-400" : "text-amber-400"
                    }`}
                  >
                    {form.isActive ? "Active" : "Inactive"}
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="rounded-lg border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving
                      ? "Saving..."
                      : editingArea
                        ? "Update Area"
                        : "Create Area"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </AuthGuard>
  );
}
