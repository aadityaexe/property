import { ThemeSpinner } from '@/components/ui/skeleton-loaders';

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50/50">
      <div className="flex flex-col items-center gap-4">
        <ThemeSpinner className="my-8" />
      </div>
    </div>
  );
}
