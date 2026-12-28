
"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { AuthGuard } from "@/components/auth/auth-guard";
import { categoryService } from "@/services/category.service";

function CreateCategoryContent() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [examples, setExamples] = useState("");
  const [pricePerKg, setPricePerKg] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Generate and clean up image preview URL.
  useEffect(() => {
    if (!image) {
      setImagePreview("");
      return;
    }

    const url = URL.createObjectURL(image);
    setImagePreview(url);

    return () => URL.revokeObjectURL(url);
  }, [image]);

  const handleImageChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      setImage(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      setImage(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      event.target.value = "";
      setImage(null);
      return;
    }

    setError("");
    setImage(file);
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const price = Number(pricePerKg);

    if (!trimmedName || !trimmedDescription) {
      setError("Category name and description are required.");
      return;
    }

    if (
      pricePerKg.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError("Please enter a valid price per KG.");
      return;
    }

    if (!image) {
      setError("Please select a category image.");
      return;
    }

    const acceptedExamples = examples
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const formData = new FormData();

    formData.append("name", trimmedName);
    formData.append("description", trimmedDescription);
    formData.append("pricePerKg", String(price));
    formData.append(
      "acceptedWasteExamples",
      JSON.stringify(acceptedExamples)
    );
    formData.append("isActive", String(isActive));
    formData.append("image", image);

    try {
      setLoading(true);

      await categoryService.createCategory(formData);

      router.push("/admin/categories");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create category."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <Link
            href="/admin/categories"
            className="text-sm text-emerald-400 hover:text-emerald-300"
          >
            ← Back to Categories
          </Link>

          <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
            Create Waste Category
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Add a new waste category to the platform.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-8"
        >
          {/* Category Name */}
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium"
            >
              Category Name *
            </label>

            <input
              id="name"
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter category name"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium"
            >
              Description *
            </label>

            <textarea
              id="description"
              required
              rows={4}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe this waste category..."
              className="w-full resize-y rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          {/* Accepted Examples */}
          <div>
            <label
              htmlFor="examples"
              className="mb-2 block text-sm font-medium"
            >
              Accepted Waste Examples
            </label>

            <input
              id="examples"
              type="text"
              value={examples}
              onChange={(e) => setExamples(e.target.value)}
              placeholder="Example 1, Example 2, Example 3"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-500"
            />

            <p className="mt-2 text-xs text-slate-500">
              Separate multiple examples using commas.
            </p>
          </div>

          {/* Price */}
          <div>
            <label
              htmlFor="pricePerKg"
              className="mb-2 block text-sm font-medium"
            >
              Price Per KG *
            </label>

            <input
              id="pricePerKg"
              type="number"
              required
              min="0"
              step="0.01"
              value={pricePerKg}
              onChange={(e) => setPricePerKg(e.target.value)}
              placeholder="Enter price per KG"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label
              htmlFor="image"
              className="mb-2 block text-sm font-medium"
            >
              Category Image *
            </label>

            <input
              id="image"
              type="file"
              required
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="block w-full cursor-pointer rounded-lg border border-slate-700 bg-slate-950 text-sm text-slate-300 file:mr-4 file:border-0 file:bg-emerald-600 file:px-4 file:py-3 file:font-medium file:text-white hover:file:bg-emerald-700"
            />

            <p className="mt-2 text-xs text-slate-500">
              JPG, PNG or WEBP. Maximum file size: 5 MB.
            </p>

            {imagePreview && (
              <div className="mt-4">
                <p className="mb-2 text-sm text-slate-400">
                  Image Preview
                </p>

                <img
                  src={imagePreview}
                  alt="Category preview"
                  className="h-48 w-full rounded-lg border border-slate-700 object-cover sm:w-72"
                />
              </div>
            )}
          </div>

          {/* Active Status */}
          <div className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-950 p-4">
            <div>
              <p className="text-sm font-medium">
                Category Status
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Inactive categories will not appear for new requests.
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-emerald-500"
              />
              <span className="text-sm">
                {isActive ? "Active" : "Inactive"}
              </span>
            </label>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
            >
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:justify-end">
            <Link
              href="/admin/categories"
              className="rounded-lg border border-slate-700 px-5 py-3 text-center text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Category"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function CreateCategoryPage() {
  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <CreateCategoryContent />
    </AuthGuard>
  );
}
