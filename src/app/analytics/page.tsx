
"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

const AnalyticsCharts = dynamic(() => import("@/components/AnalyticsCharts"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-muted">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  ),
});

export default function AnalyticsPage() {
  return <AnalyticsCharts />;
}
