'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import type { AnalyticsChartInnerProps } from './analytics-chart-inner';

const DynamicChart = dynamic(() => import('./analytics-chart-inner'), {
  ssr: false,
  loading: () => <div className="flex h-[240px] items-center justify-center text-sm text-gray-400">Loading chart...</div>
});

export function AnalyticsChart(props: AnalyticsChartInnerProps) {
  return <DynamicChart {...props} />;
}

export default AnalyticsChart;
