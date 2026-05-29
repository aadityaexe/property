"use client"
import { useEffect } from "react"
import { useRouter } from "next/navigation"

// Buyers use the unified user dashboard
export default function BuyerRedirect() {
  const router = useRouter()
  useEffect(() => { router.replace("/dashboard/user") }, [router])
  return null
}
