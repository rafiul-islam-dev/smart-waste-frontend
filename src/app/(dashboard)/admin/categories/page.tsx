
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { AuthGuard } from "@/components/auth/auth-guard";
import { SignOutButton } from "@/components/auth/sign-out-button";
import {
  categoryService,
  type WasteCategory,
} from "@/services/category.service";

type StatusFilter = "all" | "active" | "inactive";

function AdminCategoriesContent() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await categoryService.getAdminCategories({
        page,
        limit: 10,
        search: search.trim() || undefined,
        isActive:
          status === "all" ? undefined : status === "active",
      });

      // Supports common paginated API response structures.
      const list = Array.isArray(result.data)
        ? result.data
        : Array.isArray(result.data?.categories)
          ? result.data.categories
          : Array.isArray(result.categories)
            ? result.categories
            : [];

      const pagination =
        result.meta || result.pagination || result.data?.meta;

      setCategories(list);
      setTotalPages(
        Math.max(
          1,
          Number(pagination?.totalPages) || 1
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const handleStatusChange = async (category: WasteCategory) => {
    try {
      setActionLoading(category._id);
      setError("");

      await categoryService.updateStatus(
        category._id,
        !category.isActive
      );

      await fetchCategories();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update category status."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (category: WasteCategory) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(category._id);
      setError("");

      await categoryService.deleteCategory(category._id);

      await fetchCategories();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete category."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleFilterChange = (value: StatusFilter) => {
    setStatus(value);
    setPage(1);
  };

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    void fetchCategories();
  };

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-white sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-emerald-400">
              Admin Dashboard / Categories
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Waste Categories
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Manage waste types, pricing and availability.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/dashboard"
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
            >
              Dashboard
            </Link>

            <SignOutButton />
          </div>
        </header>

        {/* Actions */}
        <section className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <form
              onSubmit={handleSearch}
              className="flex flex-1 flex-col gap-3 sm:flex-row"
            >
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search categories..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm outline-none placeholder:text-slate-500 focus:border-emerald-500"
              />

              <button
                type="submit"
                className="rounded-lg bg-slate-700 px-5 py-2.5 text-sm font-medium hover:bg-slate-600"
              >
                Search
              </button>
            </form>

            <Link
              href="/admin/categories/create"
              className="rounded-lg bg-emerald-500 px-5 py-2.5 text-center text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              + Create Category
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {(["all", "active", "inactive"] as StatusFilter[]).map(
              (filter) => (
                <button
                  key={filter}
                  onClick={() => handleFilterChange(filter)}
                  className={`rounded-lg px-4 py-2 text-sm capitalize transition ${
                    status === filter
                      ? "bg-emerald-500 text-slate-950"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {filter}
                </button>
              )
            )}
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Table */}
        <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
          <div className="border-b border-slate-800 p-5">
            <h2 className="font-semibold">All Categories</h2>
            <p className="mt-1 text-sm text-slate-400">
              Manage your available waste categories.
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-400">
              Loading categories...
            </div>
          ) : categories.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-lg font-medium text-slate-300">
                No categories found
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Create a category or change your search filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-slate-950 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price / KG</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Created</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800">
                  {categories.map((category) => (
                    <tr
                      key={category._id}
                      className="transition hover:bg-slate-800/50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="h-12 w-12 rounded-lg border border-slate-700 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-800">
                              <span className="text-slate-500">N/A</span>
                            </div>
                          )}

                          <div>
                            <p className="font-medium text-white">
                              {category.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {category.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-300">
                        ৳{category.pricePerKg}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            category.isActive
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-slate-700 text-slate-300"
                          }`}
                        >
                          {category.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-400">
                        {new Date(category.createdAt).toLocaleDateString()}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/categories/${category._id}/edit`}
                            className="rounded-md bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-400 hover:bg-blue-500/20"
                          >
                            Edit
                          </Link>

                          <button
                            disabled={actionLoading === category._id}
                            onClick={() => handleStatusChange(category)}
                            className="rounded-md bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-400 hover:bg-amber-500/20 disabled:opacity-50"
                          >
                            {actionLoading === category._id
                              ? "Please wait..."
                              : category.isActive
                                ? "Deactivate"
                                : "Activate"}
                          </button>

                          <button
                            disabled={actionLoading === category._id}
                            onClick={() => handleDelete(category)}
                            className="rounded-md bg-red-500/10 px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/20 disabled:opacity-50"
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
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-slate-800 p-4">
            <p className="text-xs text-slate-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                disabled={page >= totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function AdminCategoriesPage() {
  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <AdminCategoriesContent />
    </AuthGuard>
  );
}
