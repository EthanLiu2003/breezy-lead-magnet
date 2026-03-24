"use client";

import { Phone } from "lucide-react";

interface PhoneMockupProps {
  businessName: string;
  children: React.ReactNode;
}

export default function PhoneMockup({ businessName, children }: PhoneMockupProps) {
  return (
    <div className="max-w-sm mx-auto">
      <div className="rounded-3xl border-2 border-gray-200 bg-white shadow-xl overflow-hidden">
        {/* Status bar */}
        <div className="bg-gray-900 px-5 py-2 flex items-center justify-between text-white text-xs">
          <span className="font-medium">9:41</span>
          <div className="flex items-center gap-1">
            <div className="w-4 h-2 border border-white/60 rounded-sm">
              <div className="w-3 h-1 bg-green-400 rounded-sm" />
            </div>
          </div>
        </div>

        {/* Call header */}
        <div className="bg-gray-900 px-5 pb-4 pt-2 text-center">
          <div className="w-10 h-10 rounded-full bg-breezy-500 mx-auto flex items-center justify-center mb-2">
            <Phone className="w-5 h-5 text-white" />
          </div>
          <p className="text-white font-semibold text-sm">{businessName}</p>
          <div className="flex items-center justify-center gap-1.5 mt-1">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-400 text-xs font-medium">Breezy AI Connected</span>
          </div>
        </div>

        {/* Chat area */}
        <div className="p-4 space-y-3 min-h-[320px] max-h-[400px] overflow-y-auto bg-white">
          {children}
        </div>
      </div>
    </div>
  );
}
