
import { Suspense } from "react";
import EditCategoryForm from "./edit-category-form";

interface EditCategoryPageProps {
  params: Promise<{ id: string }>;
}

interface EditCategoryContentProps {
  params: Promise<{ id: string }>;
}

async function EditCategoryContent({
  params,
}: EditCategoryContentProps) {
  const { id } = await params;

  return <EditCategoryForm categoryId={id} />;
}

function EditCategoryLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-slate-950">
      <p className="text-sm text-slate-400">
        Loading category editor...
      </p>
    </div>
  );
}

export default function EditCategoryPage({
  params,
}: EditCategoryPageProps) {
  return (
    <Suspense fallback={<EditCategoryLoading />}>
      <EditCategoryContent params={params} />
    </Suspense>
  );
}
