"use client"

import { useEffect, useState } from "react"
import { ArrowUp } from "lucide-react"
import { cn } from "@/lib/utils"

import { Tip } from "@/components/ui/tip"

export function ScrollToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <Tip label="Scroll back to top" side="left">
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Scroll to top"
        className={cn(
          "fixed bottom-6 right-6 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-all duration-300",
          visible
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-4 scale-75 opacity-0 pointer-events-none"
        )}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </Tip>
  )
}
