"use client"

import React from "react"
import { MessageSquare } from "lucide-react"

interface QuickWhatsappButtonProps {
  waUrl: string
  title?: string
}

export function QuickWhatsappButton({ waUrl, title = "Chat on WhatsApp" }: QuickWhatsappButtonProps) {
  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg transition-transform hover:scale-110 active:scale-95 z-20 pointer-events-auto"
      title={title}
    >
      <MessageSquare className="h-5 w-5 fill-current" />
    </a>
  )
}
