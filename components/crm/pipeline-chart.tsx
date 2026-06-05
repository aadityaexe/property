"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts"

const stageColors: Record<string, string> = {
  "New Lead": "#60a5fa", // blue-400
  "Contacted": "#22d3ee", // cyan-400
  "Connected": "#c084fc", // purple-400
  "Interested": "#f472b6", // pink-400
  "Follow-Up": "#fde047", // yellow-400
  "Site Visit Scheduled": "#818cf8", // indigo-400
  "Site Visit Completed": "#6366f1", // indigo-500
  "Qualified": "#2dd4bf", // teal-400
  "Negotiation": "#fb923c", // orange-400
  "Closed Won": "#4ade80", // green-400
  "Closed Lost": "#f87171", // red-400
}

interface PipelineChartProps {
  deals: any[]
}

export function PipelineChart({ deals }: PipelineChartProps) {
  // Aggregate deal values by stage
  const dataMap: Record<string, number> = {
    "New Lead": 0,
    "Contacted": 0,
    "Connected": 0,
    "Interested": 0,
    "Follow-Up": 0,
    "Site Visit Scheduled": 0,
    "Site Visit Completed": 0,
    "Qualified": 0,
    "Negotiation": 0,
    "Closed Won": 0,
    "Closed Lost": 0,
  }

  deals.forEach(deal => {
    if (dataMap[deal.stage] !== undefined) {
      dataMap[deal.stage] += (deal.value || 0)
    }
  })

  const data = Object.keys(dataMap).map(key => ({
    name: key,
    stage: key,
    value: dataMap[key]
  }))

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border p-3 rounded-lg shadow-xl">
          <p className="font-semibold">{label}</p>
          <p className="text-primary text-sm">
            Rs. {payload[0].value.toLocaleString()}
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="h-[300px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="name" 
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            dy={10}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            tickFormatter={(value) => `Rs.${(value / 1000000).toFixed(1)}M`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--secondary))', opacity: 0.4 }} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={50}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={stageColors[entry.stage] || '#ccc'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
