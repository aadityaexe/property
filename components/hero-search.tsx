"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Search, MapPin, Home, ArrowLeftRight, IndianRupee } from "lucide-react"
import { Button } from "@/components/ui/button"

export function HeroSearch() {
  const router = useRouter()
  const [searchLocation, setSearchLocation] = useState("")
  const [searchType, setSearchType] = useState("")
  const [searchTransactionType, setSearchTransactionType] = useState("buy")
  const [searchBudget, setSearchBudget] = useState("")

  function handleSearch() {
    const params = new URLSearchParams()
    if (searchLocation.trim()) params.set('search', searchLocation.trim())
    if (searchType) params.set('type', searchType)
    
    // Map transaction type correctly
    if (searchTransactionType && searchTransactionType !== 'all') {
      const purpose = searchTransactionType === 'buy' ? 'Sale' : 
                     searchTransactionType === 'rent' ? 'Rent' : 'Lease';
      params.set('purpose', purpose)
    }

    if (searchBudget) {
      if (searchBudget === '0-50L') {
        params.set('maxPrice', '5000000')
      } else if (searchBudget === '50L-1Cr') {
        params.set('minPrice', '5000000')
        params.set('maxPrice', '10000000')
      } else if (searchBudget === '1Cr+') {
        params.set('minPrice', '10000000')
      }
    }

    router.push(`/properties${params.toString() ? '?' + params.toString() : ''}`)
  }

  return (
    <div className="mx-auto mt-8 flex flex-col md:flex-row items-center w-full max-w-7xl rounded-2xl border border-border/80 bg-white shadow-xl shadow-primary/5 p-2 md:p-3 md:pr-4 md:divide-x divide-border/60 gap-2 md:gap-0">
      
      {/* Location */}
      <div className="flex flex-1 w-full items-center gap-3 px-3 md:px-5 py-3 hover:bg-secondary/20 rounded-xl transition-colors group">
        <div className="bg-muted p-1.5 rounded-full group-hover:bg-background transition-colors">
          <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold text-foreground mb-0.5 text-left">Location</p>
          <input
            type="text"
            placeholder="Enter city or locality"
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="w-full bg-transparent text-sm text-muted-foreground outline-none placeholder:text-muted-foreground/60"
          />
        </div>
      </div>

      {/* Property Type */}
      <div className="flex flex-1 w-full items-center gap-3 px-3 md:px-5 py-3 hover:bg-secondary/20 rounded-xl transition-colors group">
        <div className="bg-muted p-1.5 rounded-full group-hover:bg-background transition-colors">
          <Home className="h-4 w-4 shrink-0 text-muted-foreground" />
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold text-foreground mb-0.5 text-left">Property Type</p>
          <select
            value={searchType}
            onChange={(e) => setSearchType(e.target.value)}
            className="w-full bg-transparent text-sm text-muted-foreground outline-none appearance-none cursor-pointer"
          >
            <option value="">Select type</option>
            <option value="Villa">Villa</option>
            <option value="Apartment">Apartment</option>
            <option value="Land">Land</option>
            <option value="Commercial">Commercial</option>
            <option value="Duplex">Duplex</option>
          </select>
        </div>
      </div>

      {/* Transaction Type */}
      <div className="flex flex-1 w-full items-center gap-3 px-3 md:px-5 py-3 hover:bg-secondary/20 rounded-xl transition-colors group">
        <div className="bg-muted p-1.5 rounded-full group-hover:bg-background transition-colors">
          <ArrowLeftRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold text-foreground mb-0.5 text-left">Transaction Type</p>
          <select 
            value={searchTransactionType}
            onChange={(e) => setSearchTransactionType(e.target.value)}
            className="w-full bg-transparent text-sm text-muted-foreground outline-none appearance-none cursor-pointer"
          >
            <option value="buy">Buy</option>
            <option value="rent">Rent</option>
            <option value="lease">Lease</option>
          </select>
        </div>
      </div>

      {/* Budget */}
      <div className="flex flex-1 w-full items-center gap-3 px-3 md:px-5 py-3 hover:bg-secondary/20 rounded-xl transition-colors group">
        <div className="bg-muted p-1.5 rounded-full group-hover:bg-background transition-colors">
          <IndianRupee className="h-4 w-4 shrink-0 text-muted-foreground" />
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold text-foreground mb-0.5 text-left">Budget</p>
          <select 
            value={searchBudget}
            onChange={(e) => setSearchBudget(e.target.value)}
            className="w-full bg-transparent text-sm text-muted-foreground outline-none appearance-none cursor-pointer"
          >
            <option value="">Min - Max</option>
            <option value="0-50L">Under ₹50L</option>
            <option value="50L-1Cr">₹50L - ₹1Cr</option>
            <option value="1Cr+">Above ₹1Cr</option>
          </select>
        </div>
      </div>

      {/* Search Button */}
      <div className="w-full md:w-auto px-2 md:px-3 lg:px-4 md:pl-4 lg:pl-5 py-2 shrink-0">
        <Button onClick={handleSearch} tooltip="Search matching verified properties" className="w-full md:w-auto px-6 lg:px-8 h-12 rounded-xl font-semibold gap-2.5 transition-transform hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-primary/20 bg-[#004e33] hover:bg-[#003b26] text-white">
          <Search className="h-4 w-4" />
          <span className="md:hidden lg:inline">Search Properties</span>
          <span className="hidden md:inline lg:hidden">Search</span>
        </Button>
      </div>

    </div>
  )
}
