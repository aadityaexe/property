"use client"
import { useEffect } from "react"
import { useRouter } from "next/navigation"

// Sellers use the unified user dashboard
export default function SellerRedirect() {
  const router = useRouter()
  useEffect(() => { router.replace("/dashboard/user") }, [router])
  return null
}
