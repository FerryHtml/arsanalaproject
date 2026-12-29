"use client";

import dynamic from "next/dynamic";

function ChartSkeleton() {
  return <div className="chart-wrap skeleton" aria-busy="true" aria-label="Memuat grafik" />;
}

export const TrendChart = dynamic(() => import("./charts").then(m => m.TrendChart), {
  ssr: false,
  loading: ChartSkeleton,
});

export const DonutChart = dynamic(() => import("./charts").then(m => m.DonutChart), {
  ssr: false,
  loading: ChartSkeleton,
});
