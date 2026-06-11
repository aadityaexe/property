"use client"

import { useInView } from "@/hooks/use-in-view"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"

type AnimationVariant =
  | "fade-up"
  | "fade-down"
  | "fade-left"
  | "fade-right"
  | "fade-in"
  | "scale-up"
  | "blur-in"

interface AnimatedSectionProps {
  children: React.ReactNode
  className?: string
  variant?: AnimationVariant
  delay?: number
  duration?: number
  threshold?: number
  as?: React.ElementType
}

const variantStyles: Record<AnimationVariant, { hidden: string; visible: string }> = {
  "fade-up": {
    hidden: "translate-y-12 opacity-0",
    visible: "translate-y-0 opacity-100",
  },
  "fade-down": {
    hidden: "-translate-y-12 opacity-0",
    visible: "translate-y-0 opacity-100",
  },
  "fade-left": {
    hidden: "translate-x-12 opacity-0",
    visible: "translate-x-0 opacity-100",
  },
  "fade-right": {
    hidden: "-translate-x-12 opacity-0",
    visible: "translate-x-0 opacity-100",
  },
  "fade-in": {
    hidden: "opacity-0 scale-[0.98]",
    visible: "opacity-100 scale-100",
  },
  "scale-up": {
    hidden: "scale-90 opacity-0",
    visible: "scale-100 opacity-100",
  },
  "blur-in": {
    hidden: "opacity-0 blur-md scale-[0.98]",
    visible: "opacity-100 blur-0 scale-100",
  },
}

export function AnimatedSection({
  children,
  className,
  variant = "fade-up",
  delay = 0,
  duration = 700,
  threshold = 0.15,
  as: Tag = "div",
}: AnimatedSectionProps) {
  const { ref, isInView } = useInView<HTMLDivElement>({ threshold })
  const styles = variantStyles[variant]

  return (
    <Tag
      ref={ref}
      className={cn(
        "will-change-transform will-change-opacity",
        isInView ? styles.visible : styles.hidden,
        className
      )}
      style={{
        transitionProperty: "opacity, transform, filter",
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {children}
    </Tag>
  )
}

interface StaggerChildrenProps {
  children: React.ReactNode[]
  className?: string
  variant?: AnimationVariant
  staggerMs?: number
  duration?: number
  threshold?: number
  childClassName?: string
}

export function StaggerChildren({
  children,
  className,
  variant = "fade-up",
  staggerMs = 120,
  duration = 700,
  threshold = 0.1,
  childClassName,
}: StaggerChildrenProps) {
  const { ref, isInView } = useInView<HTMLDivElement>({ threshold })
  const styles = variantStyles[variant]

  return (
    <div ref={ref} className={className}>
      {children.map((child, i) => (
        <div
          key={i}
          className={cn(
            "will-change-transform will-change-opacity",
            isInView ? styles.visible : styles.hidden,
            childClassName
          )}
          style={{
            transitionProperty: "opacity, transform, filter",
            transitionDuration: `${duration}ms`,
            transitionDelay: `${i * staggerMs}ms`,
            transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {child}
        </div>
      ))}
    </div>
  )
}

interface CountUpProps {
  end: number
  duration?: number
  prefix?: string
  suffix?: string
  className?: string
  decimals?: number
}

export function CountUp({ end, duration = 2000, prefix = "", suffix = "", className, decimals = 0 }: CountUpProps) {
  const { ref, isInView } = useInView<HTMLSpanElement>()
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!isInView) return
    let startTime: number | null = null
    let frame: number

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(eased * end))
      if (progress < 1) {
        frame = requestAnimationFrame(step)
      }
    }

    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [isInView, end, duration])

  return (
    <span ref={ref} className={className}>
      {prefix}{decimals > 0 ? (count * (end / Math.max(end, 1))).toFixed(decimals) : count.toLocaleString("en-IN")}{suffix}
    </span>
  )
}
