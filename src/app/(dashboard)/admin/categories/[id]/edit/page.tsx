
"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import { AuthGuard } from "@/components/auth/auth-guard";
import {
  categoryService,
  type WasteCategory,
} from "@/services/category.service";

export default function EditCategoryPage() {
  const params = useParams<{ id: string }>();
  const categoryId = params.id;
  const router = useRouter();

  const [category, setCategory] = useState<WasteCategory | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [pricePerKg, setPricePerKg] = useState("");
  const [acceptedExamples, setAcceptedExamples] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        setLoading(true);
        setError("");

        const data =
          await categoryService.getAdminCategoryById(categoryId);

        setCategory(data);
        setName(data.name);
        setDescription(data.description);
        setPricePerKg(String(data.pricePerKg));
        setAcceptedExamples(
          data.acceptedWasteExamples.join(", ")
        );
        setIsActive(data.isActive);
        setImagePreview(data.image);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load category."
        );
      } finally {
        setLoading(false);
      }
    };

    if (categoryId) {
      fetchCategory();
    }
  }, [categoryId]);

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleImageChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5MB or less.");
      event.target.value = "";
      return;
    }

    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    const examples = acceptedExamples
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const price = Number(pricePerKg);

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setError("Category name must be 2–100 characters.");
      return;
    }

    if (
      trimmedDescription.length < 10 ||
      trimmedDescription.length > 1000
    ) {
      setError("Description must be 10–1000 characters.");
      return;
    }

    if (!pricePerKg.trim() || !Number.isFinite(price) || price < 0) {
      setError("Please enter a valid price per kg.");
      return;
    }

    if (examples.length === 0) {
      setError("Add at least one accepted waste example.");
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("name", trimmedName);
      formData.append("description", trimmedDescription);
      formData.append("pricePerKg", String(price));
      formData.append(
        "acceptedWasteExamples",
        JSON.stringify(examples)
      );
      formData.append("isActive", String(isActive));

      // Image is optional during update.
      if (imageFile) {
        formData.append("image", imageFile);
      }

      await categoryService.updateCategory(
        categoryId,
        formData
      );

      setSuccess("Category updated successfully.");

      router.replace("/admin/categories");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update category."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AuthGuard allowedRoles={["ADMIN"]}>
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-sm text-slate-400">
            Loading category...
          </p>
        </div>
      </AuthGuard>
    );
  }

  if (!category) {
    return (
      <AuthGuard allowedRoles={["ADMIN"]}>
        <div className="mx-auto max-w-3xl p-6">
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6">
            <h2 className="text-lg font-semibold text-white">
              Category not found
            </h2>
            <p className="mt-2 text-sm text-red-300">
              {error || "The requested category could not be found."}
            </p>
            <Link
              href="/admin/categories"
              className="mt-5 inline-block rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
            >
              Back to Categories
            </Link>
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8">
            <Link
              href="/admin/categories"
              className="text-sm text-emerald-400 hover:text-emerald-300"
            >
              ← Back to Categories
            </Link>

            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
              Edit Waste Category
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Update category information, pricing and image.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-8"
          >
            {error && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                {success}
              </div>
            )}

            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-200"
              >
                Category Name
              </label>

              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                placeholder="e.g. Plastic Waste"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-slate-200"
              >
                Description
              </label>

              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                maxLength={1000}
                required
                className="w-full resize-y rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                placeholder="Describe this waste category..."
              />
            </div>

            <div>
              <label
                htmlFor="pricePerKg"
                className="mb-2 block text-sm font-medium text-slate-200"
              >
                Price Per KG (৳)
              </label>

              <input
                id="pricePerKg"
                type="number"
                min="0"
                step="0.01"
                value={pricePerKg}
                onChange={(e) => setPricePerKg(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                placeholder="Enter price per kg"
              />
            </div>

            <div>
              <label
                htmlFor="acceptedExamples"
                className="mb-2 block text-sm font-medium text-slate-200"
              >
                Accepted Waste Examples
              </label>

              <textarea
                id="acceptedExamples"
                value={acceptedExamples}
                onChange={(e) =>
                  setAcceptedExamples(e.target.value)
                }
                rows={3}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                placeholder="Plastic bottles, containers, packaging"
              />

              <p className="mt-2 text-xs text-slate-500">
                Separate each example with a comma.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">
                Current Category Image
              </label>

              {imagePreview && (
                <div className="mb-4 overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreview}
                    alt="Category preview"
                    className="h-56 w-full object-cover"
                  />
                </div>
              )}

              <label
                htmlFor="image"
                className="block cursor-pointer rounded-lg border border-dashed border-slate-600 bg-slate-950 px-4 py-5 text-center transition hover:border-emerald-500"
              >
                <span className="text-sm font-medium text-emerald-400">
                  Choose a new image
                </span>

                <span className="mt-1 block text-xs text-slate-500">
                  JPG, PNG or WEBP — Maximum 5MB. Leave empty to keep the current image.
                </span>
              </label>

              <input
                id="image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="sr-only"
              />

              {imageFile && (
                <p className="mt-2 text-xs text-emerald-400">
                  Selected: {imageFile.name}
                </p>
              )}
            </div>

            <div className="rounded-lg border border-slate-700 bg-slate-950 p-4">
              <label className="flex cursor-pointer items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-white">
                    Category Status
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Inactive categories won't appear in new customer requests.
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-5 w-5 accent-emerald-500"
                />
              </label>

              <p
                className={`mt-3 text-xs font-medium ${
                  isActive ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {isActive ? "Active" : "Inactive"}
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-6 sm:flex-row sm:justify-end">
              <Link
                href="/admin/categories"
                className="rounded-lg border border-slate-700 px-5 py-3 text-center text-sm font-medium text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Updating..." : "Update Category"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </AuthGuard>
  );
}
