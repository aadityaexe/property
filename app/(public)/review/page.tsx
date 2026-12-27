"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ThemeSpinner } from "@/components/ui/skeleton-loaders"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AnimatedSection } from "@/components/animated"
import { CheckCircle } from "lucide-react"

export default function ReviewPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: "", location: "", text: "", rating: "5" })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      setIsAuthenticated(false)
    } else {
      setIsAuthenticated(true)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const res = await fetch("/api/v1/testimonials", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify(form)
      })
      if (res.ok) {
        setSuccess(true)
      } else {
        const data = await res.json()
        alert(data.message || data.error || "Failed to submit review. Please try again.")
      }
    } catch (err) {
      alert("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:py-24">
        <AnimatedSection variant="fade-up">
          <Card className="text-center p-6">
            <CardContent className="pt-6">
              <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Thank you!</h2>
              <p className="text-muted-foreground mb-6">
                Your review has been successfully submitted and is pending approval from our team. We appreciate your feedback!
              </p>
              <Button onClick={() => router.push("/")} className="w-full">
                Return to Home
              </Button>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:py-16">
      <AnimatedSection variant="fade-up">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-foreground">Leave a Review</h1>
          <p className="mt-2 text-muted-foreground">Share your experience with Bharat Bhoomi.</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            {isAuthenticated === null ? (
              <div className="flex justify-center py-8">
              <ThemeSpinner />
            </div>
            ) : isAuthenticated === false ? (
              <div className="text-center py-12">
                <p className="mb-6 text-muted-foreground">You must be logged in to leave a review.</p>
                <Button onClick={() => router.push("/auth/login")} className="w-full sm:w-auto px-8">
                  Go to Login
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Your Name</Label>
                  <Input 
                    placeholder="e.g. John Doe" 
                    value={form.name} 
                    onChange={e => setForm({...form, name: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input 
                    placeholder="e.g. Ranchi, Jharkhand" 
                    value={form.location} 
                    onChange={e => setForm({...form, location: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Rating (1-5)</Label>
                  <Input 
                    type="number" 
                    min="1" max="5" 
                    value={form.rating} 
                    onChange={e => setForm({...form, rating: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Review</Label>
                  <Textarea 
                    placeholder="Tell us about your experience..." 
                    rows={5} 
                    value={form.text} 
                    onChange={e => setForm({...form, text: e.target.value})} 
                    required 
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Submitting..." : "Submit Review"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </AnimatedSection>
    </div>
  )
}
