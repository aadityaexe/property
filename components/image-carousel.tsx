"use client"

import { useState } from "react"
import Image from "next/image"
import { Home, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ImageCarousel({ images, title }: { images: string[], title: string }) {
  const [currentIndex, setCurrentIndex] = useState(0)

  if (!images || images.length === 0) {
    return (
      <div className="flex relative h-full w-full items-center justify-center">
        <Home className="h-16 w-16 text-muted-foreground/30" />
      </div>
    )
  }

  if (images.length === 1) {
    return (
      <div className="flex relative h-full w-full items-center justify-center">
        <Image src={images[0]} alt={title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
      </div>
    )
  }

  const handleNext = () => setCurrentIndex((prev) => (prev + 1) % images.length)
  const handlePrev = () => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)

  return (
    <div className="relative h-full w-full group">
      <Image 
        src={images[currentIndex]} 
        alt={`${title} - Image ${currentIndex + 1}`} 
        fill 
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" 
        className="object-cover transition-opacity duration-300" 
      />
      
      {/* Navigation arrows */}
      <div className="absolute inset-0 flex items-center justify-between p-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="secondary" size="icon" className="rounded-full shadow-md bg-background/80 hover:bg-background" onClick={handlePrev}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button variant="secondary" size="icon" className="rounded-full shadow-md bg-background/80 hover:bg-background" onClick={handleNext}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Dots indicator */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
        {images.map((_, idx) => (
          <button
            key={idx}
            className={`h-2 rounded-full transition-all ${idx === currentIndex ? 'w-4 bg-primary' : 'w-2 bg-background/80'}`}
            onClick={() => setCurrentIndex(idx)}
          />
        ))}
      </div>
    </div>
  )
}
