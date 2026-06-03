import React, { useMemo } from 'react';

export default function AnimatedBackground() {
  // Generate random stars on mount
  const stars = useMemo(() => {
    return Array.from({ length: 150 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      // Restrict to the top 45% of the screen where the sky is
      top: `${Math.random() * 45}%`,
      // Slightly larger stars so they are more visible
      size: `${Math.random() * 3 + 1.5}px`, // 1.5px to 4.5px
      animationDelay: `${Math.random() * 5}s`,
      animationDuration: `${Math.random() * 4 + 4}s`, // 4s to 8s for a slower twinkle
      // Higher base opacity so they stand out more
      opacityBase: Math.random() * 0.4 + 0.6, // 0.6 to 1.0
    }));
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-bg-base">
      
      {/* 1. Base Surreal Landscape */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-80"
        style={{ 
          backgroundImage: 'url(/surreal-bg.png)',
          filter: 'contrast(115%) saturate(120%) brightness(95%)'
        }}
      />

      {/* 2. Drifting Mist Layer (Slow Pan) */}
      <div 
        className="absolute -inset-[10%] w-[120%] h-[120%] bg-cover bg-center opacity-10 animate-drift pointer-events-none"
        style={{ 
          backgroundImage: 'url(/surreal-bg.png)',
          filter: 'blur(20px) saturate(150%)',
          willChange: 'transform'
        }}
      />

      {/* 3. Twinkling Stars Layer */}
      <div className="absolute inset-0 z-0 opacity-80 pointer-events-none">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute rounded-full bg-white animate-twinkle"
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              opacity: star.opacityBase,
              animationDelay: star.animationDelay,
              animationDuration: star.animationDuration,
            }}
          />
        ))}
      </div>
      
      {/* 4. Cinematic Noise Overlay */}
      <div className="absolute inset-0 bg-noise opacity-5 z-10 pointer-events-none"></div>

      {/* 5. Breathing Vignette (Dark Edges) */}
      <div className="absolute inset-0 bg-gradient-to-t from-bg-base via-transparent to-bg-base/40 pointer-events-none z-10 animate-breathe"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-bg-base/80 via-transparent to-bg-base/80 pointer-events-none z-10 opacity-70 animate-breathe" style={{ animationDelay: '2s' }}></div>
    </div>
  );
}
