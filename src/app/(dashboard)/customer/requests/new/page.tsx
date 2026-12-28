"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { AuthGuard } from "@/components/auth/auth-guard";
import { SignOutButton } from "@/components/auth/sign-out-button";

import {
  categoryService,
  type WasteCategory,
} from "@/services/category.service";

import {
  serviceAreaService,
  type ServiceArea,
} from "@/services/service-area.service";

import { customerService } from "@/lib/customer-api";

const CUSTOMER_ONLY = ["CUSTOMER"] as const;

interface SelectedItem {
  categoryId: string;
  estimatedWeight: string;
  description: string;
}

const TIME_SLOTS = [
  "09:00 AM - 12:00 PM",
  "12:00 PM - 03:00 PM",
  "03:00 PM - 06:00 PM",
];

function CustomerNewRequestContent() {
  const router = useRouter();

  const [step, setStep] = useState(1);

  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);

  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);

  const [areaId, setAreaId] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState("");
  const [additionalInstructions, setAdditionalInstructions] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [categoryData, areaData] = await Promise.all([
          categoryService.getPublicCategories(),
          serviceAreaService.getPublicAreas(),
        ]);

        setCategories(categoryData.filter((item) => item.isActive));
        setAreas(areaData.filter((item) => item.isActive));
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load categories and service areas."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const estimatedTotal = useMemo(() => {
    return selectedItems.reduce((total, item) => {
      const category = categories.find(
        (categoryItem) => categoryItem._id === item.categoryId
      );

      const weight = Number(item.estimatedWeight);

      if (!category || !Number.isFinite(weight) || weight <= 0) {
        return total;
      }

      return total + category.pricePerKg * weight;
    }, 0);
  }, [selectedItems, categories]);

  const updateItem = (
    categoryId: string,
    field: "estimatedWeight" | "description",
    value: string
  ) => {
    setSelectedItems((previous) =>
      previous.map((item) =>
        item.categoryId === categoryId
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const toggleCategory = (categoryId: string) => {
    setSelectedItems((previous) => {
      const alreadySelected = previous.some(
        (item) => item.categoryId === categoryId
      );

      if (alreadySelected) {
        return previous.filter(
          (item) => item.categoryId !== categoryId
        );
      }

      return [
        ...previous,
        {
          categoryId,
          estimatedWeight: "",
          description: "",
        },
      ];
    });
  };

  const validateStep = () => {
    setError("");

    if (step === 1 && selectedItems.length === 0) {
      setError("Please select at least one waste category.");
      return false;
    }

    if (step === 2) {
      const invalidItem = selectedItems.some((item) => {
        const weight = Number(item.estimatedWeight);
        return !Number.isFinite(weight) || weight <= 0;
      });

      if (invalidItem) {
        setError("Please enter a valid estimated weight for every item.");
        return false;
      }
    }

    if (step === 3) {
      if (!areaId) {
        setError("Please select your service area.");
        return false;
      }

      if (!pickupAddress.trim()) {
        setError("Please enter your pickup address.");
        return false;
      }

      if (!preferredDate) {
        setError("Please select your preferred pickup date.");
        return false;
      }

      const selectedDate = new Date(`${preferredDate}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        setError("Pickup date cannot be in the past.");
        return false;
      }

      if (!preferredTimeSlot) {
        setError("Please select a preferred time slot.");
        return false;
      }
    }

    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((previous) => Math.min(previous + 1, 4));
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const payload = {
        areaId,
        pickupAddress: pickupAddress.trim(),
        preferredDate,
        preferredTimeSlot,
        ...(additionalInstructions.trim()
          ? { additionalInstructions: additionalInstructions.trim() }
          : {}),
        items: selectedItems.map((item) => ({
          categoryId: item.categoryId,
          estimatedWeight: Number(item.estimatedWeight),
          ...(item.description.trim()
            ? { description: item.description.trim() }
            : {}),
        })),
      };

      await customerService.createCollectionRequest(payload);

      setSuccess("Your collection request has been submitted successfully.");

      setTimeout(() => {
        router.push("/customer/dashboard");
      }, 1500);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to submit your collection request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedArea = areas.find((area) => area._id === areaId);

  const getCategory = (categoryId: string) =>
    categories.find((category) => category._id === categoryId);

  const formatCurrency = (amount: number) =>
    `৳${amount.toLocaleString("en-BD", {
      maximumFractionDigits: 2,
    })}`;

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        Loading request form...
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
              New Collection Request
            </p>
          </div>

          <SignOutButton />
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 py-10">
        <button
          type="button"
          onClick={() => router.push("/customer/dashboard")}
          className="mb-6 text-sm text-slate-400 transition hover:text-emerald-400"
        >
          ← Back to Dashboard
        </button>

        <div className="mb-8">
          <h2 className="text-3xl font-bold">
            Create Collection Request
          </h2>
          <p className="mt-2 text-slate-400">
            Complete the following steps to schedule your waste collection.
          </p>
        </div>

        {/* Progress */}

        <div className="mb-8 grid grid-cols-4 gap-2">
          {["Categories", "Weight", "Pickup", "Review"].map(
            (label, index) => {
              const currentStep = index + 1;
              const active = step >= currentStep;

              return (
                <div key={label}>
                  <div
                    className={`h-2 rounded-full ${
                      active ? "bg-emerald-500" : "bg-slate-800"
                    }`}
                  />
                  <p
                    className={`mt-2 text-center text-xs ${
                      active ? "text-emerald-400" : "text-slate-500"
                    }`}
                  >
                    {currentStep}. {label}
                  </p>
                </div>
              );
            }
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            {success}
          </div>
        )}

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
          {/* STEP 1: Categories */}

          {step === 1 && (
            <div>
              <h3 className="text-xl font-semibold">
                Select Waste Categories
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Select one or more categories you want to recycle.
              </p>

              {categories.length === 0 ? (
                <p className="mt-6 rounded-lg bg-slate-800 p-5 text-sm text-slate-400">
                  No active waste categories are available right now.
                </p>
              ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {categories.map((category) => {
                    const selected = selectedItems.some(
                      (item) => item.categoryId === category._id
                    );

                    return (
                      <button
                        type="button"
                        key={category._id}
                        onClick={() => toggleCategory(category._id)}
                        className={`overflow-hidden rounded-xl border text-left transition ${
                          selected
                            ? "border-emerald-500 bg-emerald-500/10"
                            : "border-slate-700 bg-slate-800 hover:border-slate-500"
                        }`}
                      >
                        {category.image && (
                          <img
                            src={category.image}
                            alt={category.name}
                            className="h-36 w-full object-cover"
                          />
                        )}

                        <div className="p-4">
                          <div className="flex items-center justify-between gap-3">
                            <h4 className="font-semibold">
                              {category.name}
                            </h4>

                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded border text-xs ${
                                selected
                                  ? "border-emerald-500 bg-emerald-500 text-white"
                                  : "border-slate-500"
                              }`}
                            >
                              {selected ? "✓" : ""}
                            </span>
                          </div>

                          <p className="mt-2 text-sm text-slate-400">
                            {category.description}
                          </p>

                          <p className="mt-3 text-sm font-semibold text-emerald-400">
                            {formatCurrency(category.pricePerKg)} / kg
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Weight */}

          {step === 2 && (
            <div>
              <h3 className="text-xl font-semibold">
                Enter Estimated Weight
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Provide the approximate weight of each selected category.
              </p>

              <div className="mt-6 space-y-5">
                {selectedItems.map((item) => {
                  const category = getCategory(item.categoryId);

                  if (!category) return null;

                  return (
                    <div
                      key={item.categoryId}
                      className="rounded-xl border border-slate-700 bg-slate-800 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-semibold">
                          {category.name}
                        </h4>

                        <span className="text-sm text-emerald-400">
                          {formatCurrency(category.pricePerKg)} / kg
                        </span>
                      </div>

                      <label className="mt-5 block text-sm text-slate-300">
                        Estimated Weight (kg)
                      </label>

                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={item.estimatedWeight}
                        onChange={(event) =>
                          updateItem(
                            item.categoryId,
                            "estimatedWeight",
                            event.target.value
                          )
                        }
                        placeholder="Example: 5"
                        className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                      />

                      <label className="mt-4 block text-sm text-slate-300">
                        Description (Optional)
                      </label>

                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(event) =>
                          updateItem(
                            item.categoryId,
                            "description",
                            event.target.value
                          )
                        }
                        placeholder="Describe the waste items..."
                        className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                      />

                      <p className="mt-3 text-sm text-slate-400">
                        Estimated fee:{" "}
                        <span className="font-semibold text-emerald-400">
                          {formatCurrency(
                            category.pricePerKg *
                              (Number(item.estimatedWeight) || 0)
                          )}
                        </span>
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                <p className="text-sm text-slate-300">
                  Estimated Total Fee
                </p>
                <p className="mt-2 text-2xl font-bold text-emerald-400">
                  {formatCurrency(estimatedTotal)}
                </p>
              </div>
            </div>
          )}

          {/* STEP 3: Pickup Information */}

          {step === 3 && (
            <div>
              <h3 className="text-xl font-semibold">
                Pickup Information
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Enter where and when you want your waste collected.
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <label className="text-sm text-slate-300">
                    Service Area
                  </label>

                  <select
                    value={areaId}
                    onChange={(event) => setAreaId(event.target.value)}
                    className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                  >
                    <option value="">Select your area</option>

                    {areas.map((area) => (
                      <option key={area._id} value={area._id}>
                        {area.name}, {area.city}
                      </option>
                    ))}
                  </select>

                  {areas.length === 0 && (
                    <p className="mt-2 text-sm text-amber-400">
                      No active service areas are currently available.
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-sm text-slate-300">
                    Complete Pickup Address
                  </label>

                  <textarea
                    rows={3}
                    value={pickupAddress}
                    onChange={(event) =>
                      setPickupAddress(event.target.value)
                    }
                    placeholder="House, road, area and other address details"
                    className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-300">
                    Preferred Pickup Date
                  </label>

                  <input
                    type="date"
                    min={new Date().toLocaleDateString("en-CA")}
                    value={preferredDate}
                    onChange={(event) =>
                      setPreferredDate(event.target.value)
                    }
                    className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-300">
                    Preferred Time Slot
                  </label>

                  <select
                    value={preferredTimeSlot}
                    onChange={(event) =>
                      setPreferredTimeSlot(event.target.value)
                    }
                    className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                  >
                    <option value="">Select a time slot</option>

                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm text-slate-300">
                    Additional Instructions (Optional)
                  </label>

                  <textarea
                    rows={3}
                    value={additionalInstructions}
                    onChange={(event) =>
                      setAdditionalInstructions(event.target.value)
                    }
                    placeholder="Any additional information for the collection team..."
                    className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Review */}

          {step === 4 && (
            <div>
              <h3 className="text-xl font-semibold">
                Review Your Request
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Please review the information before submitting.
              </p>

              <div className="mt-6 space-y-5">
                <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                  <h4 className="font-semibold text-emerald-400">
                    Selected Waste
                  </h4>

                  <div className="mt-4 space-y-4">
                    {selectedItems.map((item) => {
                      const category = getCategory(item.categoryId);

                      if (!category) return null;

                      return (
                        <div
                          key={item.categoryId}
                          className="flex flex-wrap justify-between gap-3 border-b border-slate-700 pb-3 last:border-0"
                        >
                          <div>
                            <p className="font-medium">
                              {category.name}
                            </p>
                            <p className="text-sm text-slate-400">
                              {item.estimatedWeight} kg
                            </p>

                            {item.description && (
                              <p className="mt-1 text-sm text-slate-500">
                                {item.description}
                              </p>
                            )}
                          </div>

                          <p className="font-semibold text-emerald-400">
                            {formatCurrency(
                              category.pricePerKg *
                                Number(item.estimatedWeight)
                            )}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                  <h4 className="font-semibold text-emerald-400">
                    Pickup Details
                  </h4>

                  <div className="mt-4 space-y-3 text-sm">
                    <p>
                      <span className="text-slate-400">Area: </span>
                      {selectedArea
                        ? `${selectedArea.name}, ${selectedArea.city}`
                        : "Not selected"}
                    </p>

                    <p>
                      <span className="text-slate-400">Address: </span>
                      {pickupAddress}
                    </p>

                    <p>
                      <span className="text-slate-400">Date: </span>
                      {preferredDate}
                    </p>

                    <p>
                      <span className="text-slate-400">Time: </span>
                      {preferredTimeSlot}
                    </p>

                    {additionalInstructions && (
                      <p>
                        <span className="text-slate-400">
                          Instructions:{" "}
                        </span>
                        {additionalInstructions}
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                  <p className="text-sm text-slate-300">
                    Estimated Total Fee
                  </p>

                  <p className="mt-2 text-3xl font-bold text-emerald-400">
                    {formatCurrency(estimatedTotal)}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    Final fee may change after the operator confirms the
                    actual collected weight.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-6">
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep((previous) => Math.max(previous - 1, 1));
              }}
              disabled={step === 1 || submitting}
              className="rounded-lg border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={
                  (step === 1 && categories.length === 0) ||
                  (step === 3 && areas.length === 0)
                }
                className="rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Continue →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Request"}
              </button>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default function CustomerNewRequestPage() {
  return (
    <AuthGuard allowedRoles={[...CUSTOMER_ONLY]}>
      <CustomerNewRequestContent />
    </AuthGuard>
  );
}