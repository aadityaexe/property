"use client"

import React from "react"
import { ShieldCheck, Lock, CheckCircle2, Landmark, Award, MessageSquare } from "lucide-react"
import { Badge } from "@/components/ui/badge"

import { buildWhatsAppUrl } from "@/lib/whatsapp"

interface SafetyRatingProps {
  safetyRating?: number
  legalSafety?: number
  neighborhoodSafety?: number
  investmentSafety?: number
  verifiedBadge?: boolean
  propertyTitle?: string
  propertyLocation?: string
  propertyPrice?: number
  whatsappPhone?: string
}

export function SafetyRatingCard({
  safetyRating = 9.2,
  legalSafety = 9.4,
  neighborhoodSafety = 8.8,
  investmentSafety = 9.1,
  verifiedBadge = true,
  propertyTitle = "Property",
  propertyLocation = "Location",
  propertyPrice = 0,
  whatsappPhone = "+919876543210"
}: SafetyRatingProps) {
  // Determine rating level
  const overallScore = Math.min(10, Math.max(0, safetyRating))
  
  let ratingLabel = "Very Safe"
  let badgeColor = "bg-emerald-500 text-white"
  let bgGradient = "from-emerald-50/80 via-teal-50/50 to-white border-emerald-200/80"

  if (overallScore >= 9.0) {
    ratingLabel = "Extremely Safe & Verified"
    badgeColor = "bg-emerald-600 text-white"
  } else if (overallScore >= 7.5) {
    ratingLabel = "Very Safe & Low Risk"
    badgeColor = "bg-green-600 text-white"
  } else if (overallScore >= 6.0) {
    ratingLabel = "Moderate Safety"
    badgeColor = "bg-amber-500 text-white"
    bgGradient = "from-amber-50/80 via-orange-50/50 to-white border-amber-200/80"
  } else {
    ratingLabel = "Verification Pending"
    badgeColor = "bg-red-500 text-white"
    bgGradient = "from-red-50/80 via-rose-50/50 to-white border-red-200/80"
  }

  const whatsappUrl = buildWhatsAppUrl({
    phone: whatsappPhone,
    title: propertyTitle,
    location: propertyLocation,
    price: propertyPrice,
    customMessage: `✨ *BHARAT BHOOMI SAFETY AUDIT REQUEST* ✨\n\n🏡 *Property:* ${propertyTitle}\n📍 *Location:* ${propertyLocation}\n\nHello, I would like to verify the Safety Rating & Legal Audit Documents for this property. Please share the complete safety audit report.`
  })

  return (
    <div className={`rounded-2xl border p-6 bg-gradient-to-br ${bgGradient} shadow-sm transition-all duration-300`}>
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-black/10">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-primary">
            <ShieldCheck className="h-7 w-7 text-emerald-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              Property Safety & Trust Rating
              {verifiedBadge && (
                <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 border-emerald-300 gap-1 text-xs py-0.5">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Raj Verified
                </Badge>
              )}
            </h3>
            <p className="text-xs text-gray-600">Multi-point physical & legal verification audit</p>
          </div>
        </div>

        {/* Overall Score Circle */}
        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl shadow-sm border border-black/5">
          <div className="text-right">
            <span className="block text-2xl font-black tracking-tight text-gray-900 leading-none">
              {overallScore.toFixed(1)}<span className="text-xs font-semibold text-gray-500">/10</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">{ratingLabel}</span>
          </div>
        </div>
      </div>

      {/* Safety Breakdown Progress Bars */}
      <div className="mt-5 space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">Safety Index Breakdown</h4>
        
        {/* Metric 1: Legal Title Safety */}
        <div>
          <div className="flex justify-between text-xs font-medium text-gray-700 mb-1.5">
            <span className="flex items-center gap-1.5 font-semibold">
              <Landmark className="h-3.5 w-3.5 text-blue-600" /> Legal Title & Deed Verification
            </span>
            <span className="font-bold text-gray-900">{legalSafety.toFixed(1)} / 10</span>
          </div>
          <div className="h-2 w-full bg-black/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-600 rounded-full transition-all duration-500" 
              style={{ width: `${(legalSafety / 10) * 100}%` }} 
            />
          </div>
        </div>

        {/* Metric 2: Neighborhood & Security */}
        <div>
          <div className="flex justify-between text-xs font-medium text-gray-700 mb-1.5">
            <span className="flex items-center gap-1.5 font-semibold">
              <Lock className="h-3.5 w-3.5 text-emerald-600" /> Neighborhood & Area Security
            </span>
            <span className="font-bold text-gray-900">{neighborhoodSafety.toFixed(1)} / 10</span>
          </div>
          <div className="h-2 w-full bg-black/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-600 rounded-full transition-all duration-500" 
              style={{ width: `${(neighborhoodSafety / 10) * 100}%` }} 
            />
          </div>
        </div>

        {/* Metric 3: Investment & Valuation Safety */}
        <div>
          <div className="flex justify-between text-xs font-medium text-gray-700 mb-1.5">
            <span className="flex items-center gap-1.5 font-semibold">
              <Award className="h-3.5 w-3.5 text-purple-600" /> Investment & Bank Loan Approval
            </span>
            <span className="font-bold text-gray-900">{investmentSafety.toFixed(1)} / 10</span>
          </div>
          <div className="h-2 w-full bg-black/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-purple-600 rounded-full transition-all duration-500" 
              style={{ width: `${(investmentSafety / 10) * 100}%` }} 
            />
          </div>
        </div>
      </div>

      {/* Safety Highlights List */}
      <div className="mt-5 grid grid-cols-2 gap-2 text-xs font-medium text-gray-700 bg-white/70 backdrop-blur-sm p-3.5 rounded-xl border border-black/5">
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
          <span>Clear Title & No Litigation</span>
        </div>
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
          <span>On-Ground Physical Survey</span>
        </div>
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
          <span>Bank Pre-Approved Loan</span>
        </div>
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
          <span>Government Khasra Verified</span>
        </div>
      </div>

      {/* WhatsApp Safety Audit Request */}
      <div className="mt-4 pt-3 flex items-center justify-between gap-3 border-t border-black/5">
        <p className="text-xs text-gray-600 font-medium">Want complete legal safety report on WhatsApp?</p>
        <a 
          href={whatsappUrl}
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl shadow-sm transition-transform active:scale-95 shrink-0"
        >
          <MessageSquare className="h-3.5 w-3.5 fill-current" />
          Get Safety Audit
        </a>
      </div>
    </div>
  )
}
