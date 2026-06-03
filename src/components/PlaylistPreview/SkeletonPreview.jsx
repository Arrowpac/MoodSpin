import React from 'react';
import { Loader2 } from 'lucide-react';

export default function SkeletonPreview({ statusMessage }) {
  return (
    <div className="relative w-full max-w-7xl mx-auto flex flex-col xl:flex-row items-center gap-8 pt-10 px-4 min-h-[80vh] animate-pulse">
      
      {/* Left side: Turntable Skeleton */}
      <div className="flex-1 w-full flex flex-col items-center justify-center relative">
        <div className="relative w-full max-w-2xl bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] rounded-[3rem] p-8 border-t border-l border-white/5 shadow-2xl flex flex-col md:flex-row items-center gap-8">
          
          {/* Turntable Disc Skeleton */}
          <div className="relative w-48 h-48 md:w-64 md:h-64 shrink-0 rounded-full bg-black/40 border border-white/5 flex items-center justify-center shadow-inner">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-white/20 animate-spin" />
            </div>
          </div>

          {/* Controls & Info Skeleton */}
          <div className="flex-1 flex flex-col justify-center min-w-0 px-4 w-full">
            <div className="h-8 bg-white/10 rounded-md w-3/4 mb-3"></div>
            <div className="h-4 bg-spotify-green/20 rounded-md w-1/2 mb-8"></div>
            
            {/* Media Controls Skeleton */}
            <div className="flex flex-col w-full gap-4 mb-6">
              <div className="flex justify-center gap-6">
                <div className="w-10 h-10 rounded-full bg-white/5"></div>
                <div className="w-12 h-12 rounded-full bg-white/10"></div>
                <div className="w-10 h-10 rounded-full bg-white/5"></div>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full"></div>
            </div>

            {/* Metadata Info Skeleton */}
            <div className="border-t border-white/5 pt-4">
              <div className="h-3 bg-white/5 rounded-md w-1/4 mb-3"></div>
              <div className="h-4 bg-white/10 rounded-md w-full mb-2"></div>
              <div className="h-4 bg-white/10 rounded-md w-5/6"></div>
            </div>
          </div>
        </div>

        {/* Buttons Skeleton */}
        <div className="flex gap-4 mt-8">
          <div className="h-12 w-40 bg-white/10 rounded-full"></div>
          <div className="h-12 w-48 bg-spotify-green/30 rounded-full flex items-center justify-center">
            <span className="text-spotify-green/80 font-bold tracking-widest text-sm flex items-center gap-2">
              <Loader2 size={16} className="animate-spin" /> {statusMessage || 'GENERATING...'}
            </span>
          </div>
        </div>
      </div>

      {/* Right side: TrackList Skeleton */}
      <div className="w-full xl:w-96 flex flex-col gap-3">
        {Array(5).fill(0).map((_, i) => (
          <div key={i} className="w-full h-16 bg-white/5 rounded-xl border border-white/5 flex items-center px-4 gap-4">
            <div className="w-10 h-10 bg-white/10 rounded-md shrink-0"></div>
            <div className="flex-1 flex flex-col gap-2">
              <div className="h-3 bg-white/10 rounded-md w-3/4"></div>
              <div className="h-2.5 bg-white/5 rounded-md w-1/2"></div>
            </div>
            <div className="w-8 h-3 bg-white/5 rounded-md shrink-0"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
