import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack } from 'lucide-react';
import Magnetic from '../Magnetic';

const formatTime = (ms) => {
  if (!ms || ms < 0) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export default function MediaControls({ 
  isPlaying, togglePlay, prevTrack, nextTrack, 
  position, duration, setPosition, seekTo, isDraggingRef, setIsDragging,
  currentTrackIndex, tracksLength
}) {
  const progressBarRef = useRef(null);
  const [isHovering, setIsHovering] = useState(false);
  const [hoverX, setHoverX] = useState(0);
  const [hoverTime, setHoverTime] = useState(0);
  const [localDragging, setLocalDragging] = useState(false);

  const handleBarMouseMove = (e) => {
    if (!progressBarRef.current || !duration) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    let clickX = e.clientX - rect.left;
    clickX = Math.max(0, Math.min(clickX, rect.width));
    const percentage = clickX / rect.width;
    setHoverX(percentage * 100);
    setHoverTime(percentage * duration);
  };

  const handlePointerDown = (e) => {
    if (!progressBarRef.current || !duration) return;
    isDraggingRef.current = true;
    setLocalDragging(true);
    setIsDragging(true);
    
    const rect = progressBarRef.current.getBoundingClientRect();
    let clickX = e.clientX - rect.left;
    clickX = Math.max(0, Math.min(clickX, rect.width));
    const percentage = clickX / rect.width;
    const newTimeMs = percentage * duration;
    
    setPosition(newTimeMs);
    seekTo(newTimeMs);
  };

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!isDraggingRef.current || !progressBarRef.current || !duration) return;
      const rect = progressBarRef.current.getBoundingClientRect();
      let clickX = e.clientX - rect.left;
      clickX = Math.max(0, Math.min(clickX, rect.width));
      const percentage = clickX / rect.width;
      setPosition(percentage * duration);
      setHoverX(percentage * 100);
      setHoverTime(percentage * duration);
    };

    const handlePointerUp = (e) => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        setLocalDragging(false);
        setIsDragging(false);
        if (progressBarRef.current && duration) {
          const rect = progressBarRef.current.getBoundingClientRect();
          let clickX = e.clientX - rect.left;
          clickX = Math.max(0, Math.min(clickX, rect.width));
          const percentage = clickX / rect.width;
          const newTimeMs = percentage * duration;
          seekTo(newTimeMs);
        }
      }
    };

    if (localDragging) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    }
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [localDragging, duration, setPosition, seekTo, isDraggingRef, setIsDragging]);

  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (position / duration) * 100)) : 0;

  return (
    <>
      <div className="flex items-center justify-center gap-6 mb-6">
        <button onClick={prevTrack} disabled={currentTrackIndex === 0} aria-label="Previous Track" className="text-white/50 hover:text-white disabled:opacity-20 transition-colors">
          <SkipBack size={24} />
        </button>
        <Magnetic>
          <button onClick={togglePlay} aria-label={isPlaying ? "Pause" : "Play"} className="w-14 h-14 bg-spotify-green hover:scale-105 rounded-full flex items-center justify-center text-black shadow-lg transition-transform">
            {isPlaying ? <Pause size={24} className="fill-black" aria-hidden="true" /> : <Play size={24} className="fill-black ml-1" aria-hidden="true" />}
          </button>
        </Magnetic>
        <button onClick={nextTrack} disabled={currentTrackIndex === tracksLength - 1} aria-label="Next Track" className="text-white/50 hover:text-white disabled:opacity-20 transition-colors">
          <SkipForward size={24} />
        </button>
      </div>

      <div className="mb-6 w-full flex items-center gap-3">
        <span className="text-[11px] text-white/60 font-mono tracking-wider w-10 text-right">{formatTime(position)}</span>
        <div 
          className="flex-1 h-6 flex items-center group relative cursor-pointer"
          onPointerDown={handlePointerDown}
          onPointerMove={handleBarMouseMove}
          onPointerEnter={() => setIsHovering(true)}
          onPointerLeave={() => setIsHovering(false)}
          ref={progressBarRef}
        >
          <div className={`absolute -top-8 transition-opacity duration-200 pointer-events-none ${isHovering || localDragging ? 'opacity-100' : 'opacity-0'}`} style={{ left: `${hoverX}%` }}>
             <div className="bg-[#282828] text-white text-[11px] font-bold py-1 px-2 rounded shadow-lg -translate-x-1/2">
               {formatTime(hoverTime)}
             </div>
          </div>
          <div className="w-full h-1.5 bg-white/20 rounded-full relative">
            <div className="absolute top-0 left-0 h-full bg-white group-hover:bg-spotify-green transition-colors rounded-full" style={{ width: `${progressPercent}%` }}></div>
            <div className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md -translate-x-1/2 transition-opacity ${isHovering || localDragging ? 'opacity-100' : 'opacity-0'}`} style={{ left: `${progressPercent}%` }}></div>
          </div>
        </div>
        <span className="text-[11px] text-white/60 font-mono tracking-wider w-10 text-left">{formatTime(duration)}</span>
      </div>
    </>
  );
}
