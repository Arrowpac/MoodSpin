import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Play, Pause, Disc3 } from 'lucide-react';

export default function TrackList({ tracks, currentTrackIndex, isPlaying, playTrack }) {
  const listRef = useRef(null);

  useEffect(() => {
    if (!tracks || tracks.length === 0 || !listRef.current) return;
    gsap.set(listRef.current.children, { x: 50, opacity: 0 });
    gsap.to(listRef.current.children, {
      x: 0,
      opacity: 1,
      stagger: 0.05,
      duration: 0.6,
      ease: "power2.out",
      delay: 0.5
    });
  }, [tracks]);

  return (
    <div className="w-full xl:w-[550px] h-[500px] xl:h-[80vh] relative flex-shrink-0 mt-6 xl:mt-0">
      <div className="absolute inset-0 rounded-[2rem] bg-black/40 backdrop-blur-xl border border-white/10 p-2 overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center">
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-primary/50">Tracklist</span>
          <span className="text-xs font-serif italic text-primary/50">{tracks.length} songs</span>
        </div>
        <div ref={listRef} className="flex-1 overflow-y-auto px-2 py-2 space-y-1 custom-scrollbar">
          {tracks.map((track, i) => {
            const isActive = currentTrackIndex === i;
            return (
              <div 
                key={track.id || i}
                onClick={() => playTrack(i)}
                className={`group flex items-center gap-3 p-3 rounded-xl transition-colors cursor-pointer ${isActive ? 'bg-white/10 shadow-lg' : 'hover:bg-white/5'}`}
              >
                <div className="w-10 h-10 rounded-md bg-white/10 overflow-hidden flex-shrink-0 relative">
                  {track.album?.images?.[0]?.url ? (
                    <img src={track.album.images[0].url} alt={track.album.name} className={`w-full h-full object-cover transition-all ${isActive ? 'opacity-50' : ''}`} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-white/5">
                      <Disc3 size={16} className="text-primary/30" />
                    </div>
                  )}
                  <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${isActive && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                    {isActive && isPlaying ? <Pause size={16} className="text-white fill-white" /> : <Play size={16} className="text-white fill-white ml-0.5" />}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className={`text-sm font-medium truncate transition-colors ${isActive ? 'text-spotify-green' : 'text-primary/90 group-hover:text-primary'}`}>{track.name}</h4>
                  <p className="text-xs text-primary/50 truncate font-light">{track.artists?.map(a => a.name).join(', ')}</p>
                </div>
                <div className="text-xs text-primary/30 font-light tabular-nums">
                  {track.duration_ms ? `${Math.floor(track.duration_ms / 60000)}:${((track.duration_ms % 60000) / 1000).toFixed(0).padStart(2, '0')}` : '--:--'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
