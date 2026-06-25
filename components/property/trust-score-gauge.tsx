"use client"

import React from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { Card, CardContent } from '@/components/ui/card'
import { ShieldCheck, Star } from 'lucide-react'

export function TrustScoreGauge({ score }: { score: number }) {
  const data = [
    { name: 'Score', value: score },
    { name: 'Remainder', value: 100 - score },
  ]
  
  // Color based on score
  const getColor = (s: number) => {
    if (s >= 80) return 'hsl(142.1, 76.2%, 36.3%)' // Green
    if (s >= 50) return 'hsl(47.9, 95.8%, 53.1%)'  // Yellow
    return 'hsl(0, 84.2%, 60.2%)'                  // Red
  }

  const getLabel = (s: number) => {
    if (s >= 80) return 'High Trust Property'
    if (s >= 50) return 'Verification Pending'
    return 'Unverified Property'
  }

  const color = getColor(score);

  return (
    <Card className="bg-gradient-to-br from-emerald-950 to-green-950 text-white overflow-hidden border-0 shadow-lg relative">
      <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
      <CardContent className="p-6 relative z-10 flex flex-col items-center justify-center min-h-[300px]">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-emerald-100 mb-6">Property Trust Score</h3>
        
        <div className="relative w-full h-[150px] flex justify-center">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="100%"
                startAngle={180}
                endAngle={0}
                innerRadius={80}
                outerRadius={110}
                paddingAngle={0}
                dataKey="value"
                stroke="none"
              >
                <Cell key="cell-0" fill={color} />
                <Cell key="cell-1" fill="rgba(255,255,255,0.1)" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          
          <div className="absolute bottom-0 flex flex-col items-center">
            <div className="flex items-end gap-1">
              <span className="text-5xl font-bold tracking-tighter text-white">{score}</span>
              <span className="text-lg text-emerald-200 mb-1">/100</span>
            </div>
            <p className="text-xs text-emerald-300 font-medium tracking-wide mt-1 uppercase">Trust Score</p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center space-y-3">
          <div className="flex gap-1 text-yellow-400">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star key={star} className={`w-5 h-5 ${star <= Math.round(score/20) ? 'fill-current' : 'text-emerald-800'}`} />
            ))}
          </div>
          <div className="text-center">
            <h4 className="text-lg font-bold text-white mb-1 flex items-center gap-2 justify-center">
              {score >= 80 && <ShieldCheck className="w-5 h-5 text-emerald-400" />}
              {getLabel(score)}
            </h4>
            <p className="text-xs text-emerald-200 max-w-[250px] leading-relaxed">
              {score >= 80 
                ? "This property has passed all verification checks and meets our high trust standards." 
                : "This property is currently undergoing verification checks to ensure safety and transparency."}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
