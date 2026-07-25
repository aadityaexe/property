"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { ShieldCheck, ChevronLeft, ChevronRight, Maximize2, X, Home, Camera } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { SavePropertyBookmark } from "@/components/property/save-bookmark"

interface PropertyGalleryProps {
  images: string[]
  title: string
  location: string
  purpose: string
  safetyRating: number
  propertyId: string
}

export function PropertyGallery({
  images = [],
  title,
  location,
  purpose,
  safetyRating,
  propertyId,
}: PropertyGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)

  const galleryImages = images.filter(Boolean).length > 0 ? images.filter(Boolean) : ["/placeholder-property.jpg"]

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % galleryImages.length)
  }

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
  }

  // Keyboard navigation for full screen lightbox
  useEffect(() => {
    if (!isLightboxOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") handleNext()
      if (e.key === "ArrowLeft") handlePrev()
      if (e.key === "Escape") setIsLightboxOpen(false)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isLightboxOpen, galleryImages.length])

  return (
    <>
      <div className="mb-8 grid h-[400px] gap-3 sm:h-[500px] md:grid-cols-4 md:grid-rows-2">
        {/* Main Active Image Viewport */}
        <div className="relative col-span-1 row-span-1 overflow-hidden rounded-2xl md:col-span-3 md:row-span-2 group border border-border bg-black/40">
          <Image
            src={galleryImages[activeIndex] || "/placeholder-property.jpg"}
            alt={`${title} - Photo ${activeIndex + 1}`}
            fill
            className="object-cover transition-all duration-500 cursor-pointer group-hover:scale-105"
            onClick={() => setIsLightboxOpen(true)}
            priority
          />
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none opacity-90" />

          {/* Badges Overlay */}
          <div className="absolute left-4 top-4 sm:left-6 sm:top-6 flex flex-wrap gap-2 z-10 pointer-events-auto">
            <Badge className="bg-background/90 text-foreground backdrop-blur-sm hover:bg-background border-none shadow-sm text-sm px-3 py-1 font-bold">
              For {purpose}
            </Badge>
            <Badge className="bg-emerald-600 text-white backdrop-blur-sm border-none shadow-sm text-sm px-3 py-1 font-bold flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" /> Safety Score: {safetyRating.toFixed(1)}/10
            </Badge>
          </div>

          {/* Bookmark Button */}
          <div className="absolute right-4 top-4 sm:right-6 sm:top-6 z-10 pointer-events-auto">
            <SavePropertyBookmark propertyId={propertyId} />
          </div>

          {/* Gallery Navigation Arrows on Main Image */}
          {galleryImages.length > 1 && (
            <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between z-10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="secondary"
                size="icon"
                className="rounded-full shadow-lg bg-background/80 hover:bg-background pointer-events-auto transition-transform hover:scale-110"
                onClick={(e) => {
                  e.stopPropagation()
                  handlePrev()
                }}
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                className="rounded-full shadow-lg bg-background/80 hover:bg-background pointer-events-auto transition-transform hover:scale-110"
                onClick={(e) => {
                  e.stopPropagation()
                  handleNext()
                }}
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
          )}

          {/* Fullscreen Expand CTA Button */}
          <Button
            size="sm"
            variant="secondary"
            className="absolute right-4 bottom-4 z-10 gap-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 backdrop-blur-md text-xs font-semibold px-3 py-1.5 shadow-lg border border-white/20 transition-transform hover:scale-105"
            onClick={() => setIsLightboxOpen(true)}
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">View Full Screen</span>
            <span className="font-mono text-[11px] ml-1">({activeIndex + 1}/{galleryImages.length})</span>
          </Button>

          {/* Title & Location Overlay */}
          <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 z-10 right-32 pointer-events-none">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl mb-1 line-clamp-1 drop-shadow-md">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-white/90 font-medium line-clamp-1 drop-shadow-sm">
              {location}
            </p>
          </div>
        </div>

        {/* Side Thumbnails List */}
        <div className="hidden md:grid md:grid-rows-2 gap-3 col-span-1">
          {/* Thumbnail 1 */}
          <div
            className={`relative overflow-hidden rounded-2xl cursor-pointer border transition-all duration-300 group ${
              activeIndex === 1 ? "border-primary ring-2 ring-primary/40 scale-[0.99]" : "border-border hover:border-primary/50"
            }`}
            onClick={() => setActiveIndex(1 < galleryImages.length ? 1 : 0)}
          >
            {galleryImages[1] ? (
              <Image
                src={galleryImages[1]}
                alt={`${title} - Thumbnail 2`}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
            ) : (
              <div className="h-full w-full bg-secondary/50 flex items-center justify-center">
                <Home className="h-6 w-6 text-muted-foreground/40" />
              </div>
            )}
          </div>

          {/* Thumbnail 2 / More Photos Trigger */}
          <div
            className={`relative overflow-hidden rounded-2xl cursor-pointer border transition-all duration-300 group ${
              activeIndex >= 2 ? "border-primary ring-2 ring-primary/40 scale-[0.99]" : "border-border hover:border-primary/50"
            }`}
            onClick={() => {
              if (galleryImages.length > 3) {
                setIsLightboxOpen(true)
              } else {
                setActiveIndex(2 < galleryImages.length ? 2 : 0)
              }
            }}
          >
            {galleryImages[2] ? (
              <>
                <Image
                  src={galleryImages[2]}
                  alt={`${title} - Thumbnail 3`}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                {galleryImages.length > 3 && (
                  <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center backdrop-blur-[2px] transition-colors hover:bg-black/75 text-white">
                    <Camera className="h-5 w-5 mb-1 text-primary" />
                    <span className="font-bold text-sm">+{galleryImages.length - 2} More</span>
                  </div>
                )}
              </>
            ) : (
              <div className="h-full w-full bg-secondary/50 flex items-center justify-center">
                <Home className="h-6 w-6 text-muted-foreground/40" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Horizontal Thumbnail Strip Below Gallery for Quick Switching */}
      {galleryImages.length > 1 && (
        <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {galleryImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border transition-all ${
                activeIndex === idx
                  ? "border-primary ring-2 ring-primary/50 scale-105"
                  : "border-border opacity-70 hover:opacity-100 hover:border-primary/40"
              }`}
            >
              <Image src={img} alt={`Thumbnail ${idx + 1}`} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* ── Fullscreen Lightbox Modal ────────────────────────────────────────── */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 transition-all duration-300">
          {/* Top Bar */}
          <div className="flex items-center justify-between z-10 text-white">
            <div>
              <p className="font-bold text-lg">{title}</p>
              <p className="text-xs text-white/70">Photo {activeIndex + 1} of {galleryImages.length}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 rounded-full h-10 w-10"
              onClick={() => setIsLightboxOpen(false)}
            >
              <X className="h-6 w-6" />
            </Button>
          </div>

          {/* Full Screen Main Image Container */}
          <div className="relative flex-1 my-4 flex items-center justify-center">
            <div className="relative h-full w-full max-w-5xl max-h-[80vh]">
              <Image
                src={galleryImages[activeIndex]}
                alt={`${title} Fullscreen ${activeIndex + 1}`}
                fill
                className="object-contain"
                priority
              />
            </div>

            {/* Lightbox Navigation Buttons */}
            {galleryImages.length > 1 && (
              <>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute left-2 sm:left-6 rounded-full bg-white/20 hover:bg-white/40 text-white border border-white/20 h-12 w-12 shadow-2xl transition-transform hover:scale-110"
                  onClick={handlePrev}
                >
                  <ChevronLeft className="h-6 w-6" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute right-2 sm:right-6 rounded-full bg-white/20 hover:bg-white/40 text-white border border-white/20 h-12 w-12 shadow-2xl transition-transform hover:scale-110"
                  onClick={handleNext}
                >
                  <ChevronRight className="h-6 w-6" />
                </Button>
              </>
            )}
          </div>

          {/* Lightbox Bottom Thumbnail Bar */}
          <div className="flex justify-center items-center gap-2 overflow-x-auto py-2 z-10 max-w-3xl mx-auto">
            {galleryImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIndex(idx)}
                className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                  activeIndex === idx ? "border-primary scale-110 ring-2 ring-primary" : "border-transparent opacity-50 hover:opacity-100"
                }`}
              >
                <Image src={img} alt={`Thumb ${idx + 1}`} fill className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
