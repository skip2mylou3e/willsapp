"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function GenerateWillPage() {
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    // Redirect to the will detail page - generation is handled via API
    router.replace(`/dashboard/wills/${params.id}`);
  }, [params.id, router]);

  return (
    <div className="text-center py-12 text-slate-500">
      Redirecting...
    </div>
  );
}
