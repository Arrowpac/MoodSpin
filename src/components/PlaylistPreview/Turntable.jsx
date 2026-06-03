import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Disc3 } from 'lucide-react';

export default function Turntable({ currentTrack, isPlaying, saveSuccess }) {
  const vinylRef = useRef(null);
  const tonearmRef = useRef(null);
  const vinylSpinAnimation = useRef(null);

  useEffect(() => {
    gsap.set(vinylRef.current, { rotation: 0 });
    gsap.set(tonearmRef.current, { rotation: -15, transformOrigin: "top center" });
    
    vinylSpinAnimation.current = gsap.to(vinylRef.current, {
      rotation: 360,
      duration: 4,
      repeat: -1,
      ease: "none",
      paused: true
    });

    return () => {
      if (vinylSpinAnimation.current) vinylSpinAnimation.current.kill();
    };
  }, []);

  useEffect(() => {
    if (isPlaying) {
      gsap.to(tonearmRef.current, { rotation: 20, duration: 0.8, ease: "power2.out" });
      if (vinylSpinAnimation.current) vinylSpinAnimation.current.play();
    } else {
      gsap.to(tonearmRef.current, { rotation: -15, duration: 0.8, ease: "power2.out" });
      if (vinylSpinAnimation.current) vinylSpinAnimation.current.pause();
    }
  }, [isPlaying]);

  return (
    <div className="relative w-56 h-56 sm:w-64 sm:h-64 md:w-80 md:h-80 flex-shrink-0 mx-auto">
      <div className="absolute inset-0 bg-black/50 rounded-full blur-md translate-y-4"></div>
      <div ref={vinylRef} className="absolute inset-0 rounded-full bg-black shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] border border-white/10 flex items-center justify-center" style={{ background: 'radial-gradient(circle, #111 20%, #000 80%)' }}>
        <div className="absolute inset-[8%] rounded-full border border-white/5"></div>
        <div className="absolute inset-[16%] rounded-full border border-white/5"></div>
        <div className="absolute inset-[24%] rounded-full border border-white/5"></div>
        <div className="absolute inset-[32%] rounded-full border border-white/5"></div>
        <div className="absolute inset-[40%] rounded-full border border-white/5"></div>
        <div className="absolute w-[35%] h-[35%] rounded-full overflow-hidden border-2 border-[#111] shadow-inner relative flex items-center justify-center bg-zinc-900">
          {currentTrack?.album?.images?.[0]?.url ? (
            <img src={currentTrack.album.images[0].url} alt="Album Art" className="w-full h-full object-cover" />
          ) : (
            <Disc3 className="text-white/20 w-1/2 h-1/2" />
          )}
          <div className="absolute w-3 h-3 bg-gradient-to-b from-[#333] to-black rounded-full z-10 shadow-[inset_0_1px_3px_rgba(0,0,0,1)] border border-black/50"></div>
        </div>
      </div>
      <div ref={tonearmRef} className="absolute -top-4 -right-8 w-12 h-56 z-20 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-gradient-to-br from-zinc-400 to-zinc-700 shadow-xl border-2 border-zinc-900 flex items-center justify-center">
          <div className="w-6 h-6 rounded-full bg-zinc-800 shadow-inner"></div>
        </div>
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-2 h-40 bg-gradient-to-r from-zinc-300 via-zinc-400 to-zinc-500 rounded-full shadow-md origin-top rotate-[-5deg]"></div>
        <div className="absolute bottom-2 left-1/2 w-5 h-12 bg-zinc-800 rounded-sm shadow-2xl origin-top rotate-[25deg] translate-x-1 translate-y-3 border-t border-zinc-600"></div>
      </div>
    </div>
  );
}
