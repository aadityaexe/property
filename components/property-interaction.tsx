"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { MessageSquare, Heart, Calendar, PhoneCall } from "lucide-react"
import { buildWhatsAppUrl } from "@/lib/whatsapp"

export function PropertyInteraction({ 
  propertyId, 
  sellerId,
  propertyTitle = "Property",
  location = "",
  price = 0,
  whatsappPhone = "+919876543210"
}: { 
  propertyId: string
  sellerId: string 
  propertyTitle?: string
  location?: string
  price?: number
  whatsappPhone?: string
}) {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  
  const [saving, setSaving] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [showInquire, setShowInquire] = useState(false)
  const [showTour, setShowTour] = useState(false)
  const [message, setMessage] = useState("")
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (isAuthenticated) {
      const token = localStorage.getItem("token")
      fetch("/api/v1/user-activity", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ propertyId, action: "view" })
      }).catch(console.error)

      // Check if property is already saved in favorites
      fetch("/api/v1/user/saved-properties", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
        .then((res) => res.json())
        .then((json) => {
          if (json.success && Array.isArray(json.data)) {
            const exists = json.data.some((p: any) => p.id === propertyId)
            setIsSaved(exists)
          }
        })
        .catch(() => {})
    }
  }, [isAuthenticated, propertyId])

  const whatsappUrl = buildWhatsAppUrl({
    phone: whatsappPhone,
    title: propertyTitle,
    location,
    price,
    propertyId
  })

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      router.push(`/auth/login?redirect=/properties/${propertyId}`)
      return
    }

    setSaving(true)
    const token = localStorage.getItem("token")
    try {
      if (isSaved) {
        const res = await fetch(`/api/v1/user/saved-properties?propertyId=${propertyId}`, {
          method: "DELETE",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
        if (res.ok) {
          setIsSaved(false)
          toast.success("Removed from favorites.")
        }
      } else {
        const res = await fetch("/api/v1/user/saved-properties", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify({ propertyId }),
        })
        if (res.ok) {
          setIsSaved(true)
          toast.success("Saved to favorites!")
        }
      }
    } catch (err) {
      toast.error("Failed to update favorite status.")
    } finally {
      setSaving(false)
    }
  }

  const handleInquireClick = () => {
    if (!isAuthenticated) {
      router.push(`/auth/login?redirect=/properties/${propertyId}`)
      return
    }
    setShowInquire(true)
  }

  const handleTourClick = () => {
    if (!isAuthenticated) {
      router.push(`/auth/login?redirect=/properties/${propertyId}`)
      return
    }
    setShowTour(true)
  }

  const submitInquiry = async () => {
    setSending(true)
    try {
      const token = localStorage.getItem("token")
      const res = await fetch("/api/v1/user/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ propertyId, notes: message })
      })
      if (res.ok) {
        setShowInquire(false)
        setMessage("")
        toast.success("Your inquiry has been sent to the seller.")
        fetch("/api/v1/user-activity", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify({ propertyId, action: "inquiry", details: { message } })
        }).catch(console.error)
      }
    } finally {
      setSending(false)
    }
  }

  const submitTour = async () => {
    if (!date || !time) {
      toast.error("Please select a date and time.")
      return
    }
    setSending(true)
    try {
      const token = localStorage.getItem("token")
      const res = await fetch("/api/v1/tours", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ propertyId, date, time, notes: message })
      })
      if (res.ok) {
        setShowTour(false)
        setDate("")
        setTime("")
        setMessage("")
        toast.success("Your tour request has been submitted!")
      } else {
        const json = await res.json()
        toast.error(json.message || "Failed to book tour.")
      }
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3 p-6">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full"
        >
          <Button 
            tooltip="Chat directly with seller on WhatsApp"
            className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm"
          >
            <MessageSquare className="h-4 w-4 fill-current" />
            Chat on WhatsApp
          </Button>
        </a>
        <Button 
          tooltip="Schedule a physical site visit"
          className="w-full h-11 gap-2 transition-transform hover:scale-[1.02] active:scale-[0.98]"
          onClick={handleTourClick}
        >
          <Calendar className="h-4 w-4" />
          Book a Tour
        </Button>
        <Button 
          variant="outline" 
          tooltip="Send an inquiry message to seller"
          className="w-full h-11 gap-2 transition-transform hover:scale-[1.02] active:scale-[0.98]"
          onClick={handleInquireClick}
        >
          <PhoneCall className="h-4 w-4" />
          Contact Seller
        </Button>
        <Button
          variant="ghost"
          disabled={saving}
          onClick={toggleFavorite}
          tooltip={isSaved ? "Remove from saved favorites" : "Save this property to your favorites"}
          className={`w-full h-10 gap-2 border transition-all ${
            isSaved 
              ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 font-semibold" 
              : "border-border hover:bg-secondary text-muted-foreground"
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? "fill-rose-500 text-rose-500" : ""}`} />
          {isSaved ? "Saved to Favorites" : "Save to Favorites"}
        </Button>
      </div>

      <Dialog open={showInquire} onOpenChange={setShowInquire}>
        <DialogContent>
          <DialogHeader><DialogTitle>Contact Seller & Inquiry</DialogTitle></DialogHeader>
          <div className="py-4 space-y-4">
            <Textarea 
              placeholder="I am interested in this property..." 
              value={message} 
              onChange={e => setMessage(e.target.value)} 
              rows={4} 
            />
            <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800">
              <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Or get instant reply on WhatsApp</span>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-1 text-xs">
                  <MessageSquare className="h-3.5 w-3.5 fill-current" /> WhatsApp
                </Button>
              </a>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInquire(false)}>Cancel</Button>
            <Button onClick={submitInquiry} disabled={sending || !message.trim()}>
              {sending ? "Sending..." : "Send Message"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showTour} onOpenChange={setShowTour}>
        <DialogContent>
          <DialogHeader><DialogTitle>Book a Property Tour</DialogTitle></DialogHeader>
          <div className="py-4 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Date</Label>
                <Input type="date" value={date} onChange={e => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Time</Label>
                <Input type="time" value={time} onChange={e => setTime(e.target.value)} />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Additional Notes (Optional)</Label>
              <Textarea 
                placeholder="Any specific questions or requests?" 
                value={message} 
                onChange={e => setMessage(e.target.value)} 
                rows={3} 
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTour(false)}>Cancel</Button>
            <Button onClick={submitTour} disabled={sending || !date || !time}>
              {sending ? "Booking..." : "Confirm Tour"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
