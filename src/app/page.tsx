import ApiStatus from "@/components/system/api-status";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-50 p-6 text-slate-900">

      <div className="max-w-xl text-center">
        <h1 className="text-4xl font-bold tracking-tight">
          Smart Waste
        </h1>

        <p className="mt-3 text-slate-600">
          Smart Waste Collection & Recycling Platform
        </p>
      </div>

      <div className="w-full max-w-md">
        <ApiStatus />
      </div>

    </main>
  );
}