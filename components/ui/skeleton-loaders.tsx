import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { TableRow, TableCell } from '@/components/ui/table';
import { Building, Loader2 } from 'lucide-react';

/**
 * Renders multiple rows of skeletons for tables.
 */
export function TableSkeleton({ columns = 5, rows = 3 }: { columns?: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <TableRow key={rowIndex}>
          {Array.from({ length: columns }).map((_, colIndex) => (
            <TableCell key={colIndex} className="py-4">
              <Skeleton className="h-5 w-full max-w-[200px]" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

/**
 * Renders a mobile-friendly skeleton card mimicking the dual-view structure.
 */
export function CardSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4 w-full">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="border border-gray-100 rounded-lg p-4 bg-white shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <Skeleton className="h-6 w-[120px]" />
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
          <Skeleton className="h-4 w-[180px]" />
          <Skeleton className="h-4 w-[140px]" />
          <Skeleton className="h-4 w-[160px]" />
        </div>
      ))}
    </div>
  );
}

/**
 * A reusable theme-related spinner when skeletons aren't viable.
 */
export function ThemeSpinner({ className = "" }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Outer glowing ring */}
      <div className="absolute inset-0 rounded-full border border-[#005c42]/30 animate-ping opacity-75"></div>
      {/* Inner spinning/pulsing container */}
      <div className="relative bg-white p-2 rounded-full shadow-sm animate-pulse">
        <Building className="h-4 w-4 text-[#005c42]" />
      </div>
    </div>
  );
}

/**
 * Basic Loader2 spinner for text buttons (simpler than ThemeSpinner).
 */
export function ButtonLoader({ text = "Loading..." }: { text?: string }) {
  return (
    <>
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      {text}
    </>
  );
}
