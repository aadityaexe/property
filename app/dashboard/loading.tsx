import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50/50">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-[#005c42]" />
        <p className="text-gray-500 font-medium animate-pulse">Loading dashboard...</p>
      </div>
    </div>
  );
}
