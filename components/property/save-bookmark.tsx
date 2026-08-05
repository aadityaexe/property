"use client"

import { useState, useEffect } from "react"
import { Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

export function SavePropertyBookmark({ propertyId }: { propertyId: string }) {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState(false)

  // Fetch initial saved status
  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false)
      return
    }

    const checkSavedStatus = async () => {
      try {
        const token = localStorage.getItem("token")
        const res = await fetch("/api/v1/user/saved-properties", {
          headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }
        })
        if (res.ok) {
          const data = await res.json()
          if (data.success && data.data) {
            const isSaved = data.data.some((p: any) => p.id === propertyId)
            setSaved(isSaved)
          }
        }
      } catch (err) {
        console.error("Error checking saved status", err)
      } finally {
        setLoading(false)
      }
    }
    checkSavedStatus()
  }, [isAuthenticated, propertyId])

  const toggleSave = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to save properties to your wishlist.")
      router.push(`/auth/login?redirect=/properties/${propertyId}`)
      return
    }

    setToggling(true)
    try {
      const token = localStorage.getItem("token")
      
      if (saved) {
        // Remove from wishlist
        const res = await fetch(`/api/v1/user/saved-properties?propertyId=${propertyId}`, {
          method: "DELETE",
          headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }
        })
        if (res.ok) {
          setSaved(false)
          toast.success("Removed from wishlist")
        }
      } else {
        // Add to wishlist
        const res = await fetch("/api/v1/user/saved-properties", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}) 
          },
          body: JSON.stringify({ propertyId })
        })
        if (res.ok) {
          setSaved(true)
          toast.success("Added to your wishlist!")
        }
      }
    } catch (err) {
      toast.error("An error occurred while updating wishlist")
    } finally {
      setToggling(false)
    }
  }

  if (loading) {
    return (
      <Button variant="outline" size="icon" className="h-10 w-10 rounded-full bg-white/20 backdrop-blur-md border-white/40 shadow-sm opacity-50 cursor-not-allowed">
        <Heart className="h-5 w-5 text-white" />
      </Button>
    )
  }

  return (
    <Button 
      variant="outline" 
      size="icon" 
      onClick={toggleSave}
      disabled={toggling}
      tooltip={saved ? "Remove from wishlist" : "Add to wishlist"}
      className={`h-10 w-10 rounded-full backdrop-blur-md border shadow-sm transition-all duration-300 hover:scale-110 active:scale-95 ${
        saved 
          ? "bg-rose-500 hover:bg-rose-600 border-rose-500 text-white" 
          : "bg-white/20 hover:bg-white/40 border-white/40 text-white"
      }`}
    >
      <Heart className={`h-5 w-5 ${saved ? "fill-white" : ""}`} />
    </Button>
  )
}
