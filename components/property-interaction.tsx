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

export function PropertyInteraction({ propertyId, sellerId }: { propertyId: string, sellerId: string }) {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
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
    }
  }, [isAuthenticated, propertyId])

  const handleSave = async () => {
    if (!isAuthenticated) {
      router.push(`/auth/login?redirect=/properties/${propertyId}`)
      return
    }
    
    setSaving(true)
    try {
      const token = localStorage.getItem("token")
      const res = await fetch("/api/v1/user/saved-properties", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ propertyId })
      })
      if (res.ok) {
        setSaved(true)
        fetch("/api/v1/user-activity", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify({ propertyId, action: "save" })
        }).catch(console.error)
      }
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
        <Button 
          className="w-full transition-transform hover:scale-[1.02] active:scale-[0.98]"
          onClick={handleTourClick}
        >
          Book a Tour
        </Button>
        <Button 
          variant="outline" 
          className="w-full transition-transform hover:scale-[1.02] active:scale-[0.98]"
          onClick={handleInquireClick}
        >
          Contact Seller
        </Button>
        <Button 
          variant={saved ? "default" : "secondary"} 
          className={`w-full transition-transform hover:scale-[1.02] active:scale-[0.98] ${saved ? "bg-red-500 hover:bg-red-600 text-white" : ""}`}
          onClick={handleSave}
          disabled={saving || saved}
        >
          {saving ? "Saving..." : saved ? "Saved!" : "Save Property"}
        </Button>
      </div>

      <Dialog open={showInquire} onOpenChange={setShowInquire}>
        <DialogContent>
          <DialogHeader><DialogTitle>Contact Seller</DialogTitle></DialogHeader>
          <div className="py-4">
            <Textarea 
              placeholder="I am interested in this property..." 
              value={message} 
              onChange={e => setMessage(e.target.value)} 
              rows={4} 
            />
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
