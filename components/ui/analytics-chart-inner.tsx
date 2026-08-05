'use client';

import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export interface AnalyticsChartInnerProps {
  data: any[];
  xKey?: string;
  dataKey?: string;
  color?: string;
  height?: number;
}

export default function AnalyticsChartInner({
  data,
  xKey = 'month',
  dataKey = 'value',
  color = '#005c42',
  height = 240,
}: AnalyticsChartInnerProps) {
  if (!data || data.length === 0) {
    return <div className="flex h-[200px] items-center justify-center text-sm text-gray-400">No chart data available</div>;
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id={`color-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.4} />
              <stop offset="95%" stopColor={color} stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
          <XAxis dataKey={xKey} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#888' }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#888' }} />
          <Tooltip
            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #eee', fontSize: '12px' }}
          />
          <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} fillOpacity={1} fill={`url(#color-${dataKey})`} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
