import { Building } from 'lucide-react';

export default function GlobalLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50/50">
      <div className="flex flex-col items-center justify-center gap-6">
        <div className="relative flex items-center justify-center">
          {/* Outer glowing ring */}
          <div className="absolute inset-0 rounded-full border-4 border-[#005c42]/20 animate-ping opacity-75 h-20 w-20"></div>
          {/* Inner spinning/pulsing container */}
          <div className="relative bg-white p-5 rounded-full shadow-lg border border-gray-100 animate-pulse">
            <Building className="h-10 w-10 text-[#005c42]" />
          </div>
        </div>
        <p className="text-[#005c42] font-semibold tracking-wide animate-pulse uppercase text-sm">
          Loading Data...
        </p>
      </div>
    </div>
  );
}
