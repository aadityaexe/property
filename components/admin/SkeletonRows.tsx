import { TableCell, TableRow } from '@/components/ui/table';

interface SkeletonRowsProps {
  cols: number;
  rows?: number;
}

/** Renders placeholder skeleton rows for table loading states. */
export function SkeletonRows({ cols, rows = 8 }: SkeletonRowsProps) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRow key={i}>
          {Array.from({ length: cols }).map((__, j) => (
            <TableCell key={j}>
              <div className="h-4 rounded bg-muted animate-pulse" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}
