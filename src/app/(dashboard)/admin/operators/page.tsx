
"use client";

import { useCallback, useEffect, useState } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import {
  createOperatorAccount,
  getOperators,
  type CreateOperatorData,
} from "@/lib/admin-api";
import { SignOutButton } from "@/components/auth/sign-out-button";

interface Operator {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

function OperatorsContent() {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadOperators = useCallback(async (page: number) => {
    try {
      setLoading(true);
      setError("");

      const result = await getOperators(page, 10);

      setOperators(result.data || []);
      setPagination(result.pagination);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load operators."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOperators(pagination.page);
  }, [loadOperators, pagination.page]);

  const handleCreateOperator = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    const operatorData: CreateOperatorData = {
      name: name.trim(),
      email: email.trim(),
      password,
    };

    try {
      setCreating(true);

      await createOperatorAccount(operatorData);

      setName("");
      setEmail("");
      setPassword("");
      setSuccess("Operator account created successfully.");

      await loadOperators(1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create operator."
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Operator Management
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Create and manage waste collection operators.
            </p>
          </div>

          <SignOutButton />
        </header>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300"
          >
            {success}
          </div>
        )}

        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-7">
          <h2 className="mb-6 text-xl font-semibold">
            Create New Operator
          </h2>

          <form
            onSubmit={handleCreateOperator}
            className="grid gap-5 sm:grid-cols-2"
          >
            <div>
              <label
                htmlFor="operator-name"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Full Name
              </label>

              <input
                id="operator-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter operator name"
                minLength={2}
                maxLength={100}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="operator-email"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Email Address
              </label>

              <input
                id="operator-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="operator@example.com"
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="operator-password"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Initial Password
              </label>

              <input
                id="operator-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimum 8 characters"
                minLength={8}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={creating}
                className="w-full rounded-lg bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creating ? "Creating..." : "Create Operator"}
              </button>
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-5">
            <div>
              <h2 className="text-xl font-semibold">
                All Operators
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Total operators: {pagination.total}
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadOperators(pagination.page)}
              disabled={loading}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {loading ? (
            <div className="p-10 text-center text-slate-400">
              Loading operators...
            </div>
          ) : operators.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              No operators found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="bg-slate-950 text-slate-400">
                  <tr>
                    <th className="px-5 py-4 font-medium">Name</th>
                    <th className="px-5 py-4 font-medium">Email</th>
                    <th className="px-5 py-4 font-medium">Role</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800">
                  {operators.map((operator) => (
                    <tr
                      key={operator.id}
                      className="transition hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-4 font-medium text-white">
                        {operator.name}
                      </td>

                      <td className="px-5 py-4 text-slate-300">
                        {operator.email}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                          {operator.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 p-5">
            <p className="text-sm text-slate-400">
              Page {pagination.page} of {Math.max(1, pagination.totalPages)}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1 || loading}
                onClick={() => {
                  void loadOperators(pagination.page - 1);
                }}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={
                  pagination.page >= pagination.totalPages || loading
                }
                onClick={() => {
                  void loadOperators(pagination.page + 1);
                }}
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

export default function AdminOperatorsPage() {
  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <OperatorsContent />
    </AuthGuard>
  );
}
