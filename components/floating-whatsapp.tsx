"use client"

import React, { useState, useEffect } from "react"
import { MessageCircle, X, Send } from "lucide-react"
import { Tip } from "@/components/ui/tip"

interface FloatingWhatsappProps {
  phone?: string
  supportName?: string
}

export function FloatingWhatsapp({
  phone = "+919876543210",
  supportName = "Bharat Bhoomi Property Help"
}: FloatingWhatsappProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [hasPrompted, setHasPrompted] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    // Show quick greeting badge after 3 seconds
    const timer = setTimeout(() => {
      setHasPrompted(true)
    }, 3000)
    return () => clearTimeout(timer)
  }, [])

  const cleanPhone = phone.replace(/[^0-9]/g, '') || "919876543210"

  const handleSend = () => {
    const text = encodeURIComponent(message.trim() || "Hi, I have an inquiry regarding property verification / listing.")
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, "_blank")
  }

  return (
    <div className="fixed bottom-6 right-6 z-[999] flex flex-col items-end gap-3 font-sans pointer-events-auto">
      {/* Quick Greeting Popup */}
      {isOpen && (
        <div className="w-80 rounded-2xl bg-white p-4 shadow-2xl border border-gray-100 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center justify-between border-b pb-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="h-10 w-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold shadow-md">
                  <MessageCircle className="h-6 w-6 fill-current" />
                </div>
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white"></span>
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 leading-tight">{supportName}</h4>
                <p className="text-[11px] font-medium text-emerald-600">Online | Instant Reply</p>
              </div>
            </div>

            <Tip label="Close chat window">
              <button 
                onClick={() => setIsOpen(false)} 
                className="text-gray-400 hover:text-gray-600 rounded-full p-1 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </Tip>
          </div>

          <div className="bg-emerald-50/70 p-3 rounded-xl mb-3 text-xs text-gray-700 leading-relaxed border border-emerald-100">
            👋 Hello! Looking for verified properties or need legal land verification? Ask us on WhatsApp!
          </div>

          <div className="flex items-center gap-2">
            <input 
              type="text" 
              placeholder="Type your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="flex-1 bg-gray-100 text-xs text-gray-900 rounded-xl px-3 py-2.5 outline-none border border-transparent focus:border-emerald-500 focus:bg-white transition-all"
            />
            <Tip label="Send WhatsApp message">
              <button 
                onClick={handleSend}
                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl p-2.5 shadow-md transition-transform active:scale-95 flex items-center justify-center shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </Tip>
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      <div className="relative group">
        {!isOpen && hasPrompted && (
          <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-gray-900 text-white text-xs font-semibold px-3 py-1.5 shadow-lg animate-in fade-in slide-in-from-right-2 duration-300">
            <span>Chat on WhatsApp</span>
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </div>
        )}

        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Chat on WhatsApp"
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xl hover:bg-emerald-600 transition-all duration-300 hover:scale-105 active:scale-95 group"
        >
          <span className="absolute -inset-1 rounded-full bg-emerald-400 opacity-40 animate-ping"></span>
          {isOpen ? (
            <X className="h-6 w-6 relative z-10" />
          ) : (
            <MessageCircle className="h-7 w-7 relative z-10 fill-current" />
          )}
        </button>
      </div>
    </div>
  )
}
