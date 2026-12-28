
import { Suspense } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import RequestDetails from "./request-details";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function RequestDetailsPageContent({ params }: PageProps) {
  const { id } = await params;

  return <RequestDetails requestId={id} />;
}

export default function CustomerRequestDetailsPage({
  params,
}: PageProps) {
  return (
    <AuthGuard allowedRoles={["CUSTOMER"]}>
      <Suspense
        fallback={
          <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
            Loading request details...
          </main>
        }
      >
        <RequestDetailsPageContent params={params} />
      </Suspense>
    </AuthGuard>
  );
}
