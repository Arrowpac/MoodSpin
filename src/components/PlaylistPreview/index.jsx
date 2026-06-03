import React, { useRef } from 'react';
import { Save, RefreshCw, CheckCircle, Loader2, ExternalLink, Bookmark, X } from 'lucide-react';
import Magnetic from '../Magnetic';
import { useSpotifyPlayer } from '../../hooks/useSpotifyPlayer';
import { useToast } from '../../contexts/ToastContext';
import Turntable from './Turntable';
import MediaControls from './MediaControls';
import TrackList from './TrackList';

export default function PlaylistPreview({ 
  tracks, metadata, onRegenerate, onSaveSpotify, onSaveProfile, 
  isSaving, saveSuccess, onCloseSuccess, playlistUrl, hasSpotifyAuth, onSpotifyLogin 
}) {
  const containerRef = useRef(null);
  const { addToast } = useToast();

  const {
    isPlaying,
    currentTrackIndex,
    position,
    setPosition,
    duration,
    isDraggingRef,
    setIsDragging,
    playTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo
  } = useSpotifyPlayer(tracks, addToast);

  if (!tracks || tracks.length === 0) return null;

  const currentTrack = tracks[currentTrackIndex];

  return (
    <div ref={containerRef} className="relative w-full max-w-[1600px] mx-auto flex flex-col xl:flex-row items-center gap-8 pt-10 px-4 min-h-[80vh]">
      
      {/* Hidden Spotify Iframe Controller */}
      <div id="hidden-spotify-iframe" className="opacity-0 pointer-events-none absolute w-0 h-0"></div>

      {/* Left side: Turntable UI */}
      <div className="flex-1 w-full flex flex-col items-center justify-center relative">
        
        {/* Removed blocking success modal */}

        {/* TURNTABLE BASE */}
        <div className={`relative w-full max-w-4xl bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] rounded-[3rem] p-6 md:p-8 border-t border-l border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.8)] flex flex-col md:flex-row items-center gap-6 md:gap-10 transition-all duration-1000`}>
          
          <Turntable 
            currentTrack={currentTrack} 
            isPlaying={isPlaying} 
            saveSuccess={false} 
          />

          {/* Integrated Controls & Info */}
          <div className="flex-1 flex flex-col justify-center min-w-0 px-4">
            <h2 className="text-2xl font-bold text-white truncate mb-1">
              {currentTrack?.name || 'Loading...'}
            </h2>
            <p className="text-sm text-spotify-green font-medium truncate mb-6">
              {currentTrack?.artists?.map(a => a.name).join(', ')}
            </p>
            
            <MediaControls 
              isPlaying={isPlaying}
              togglePlay={togglePlay}
              prevTrack={prevTrack}
              nextTrack={nextTrack}
              position={position}
              duration={duration}
              setPosition={setPosition}
              seekTo={seekTo}
              isDraggingRef={isDraggingRef}
              setIsDragging={setIsDragging}
              currentTrackIndex={currentTrackIndex}
              tracksLength={tracks.length}
            />

            {/* Playlist Metadata Info */}
            <div className="border-t border-white/10 pt-4">
              <span className="text-xs font-semibold tracking-widest uppercase text-white/30 block mb-1">Playlist Vibe</span>
              <p className="text-sm font-serif italic text-white/60 leading-relaxed line-clamp-2">
                {metadata?.description || 'A custom generated soundscape.'}
              </p>
            </div>
          </div>
        </div>

        {/* Save & Action Buttons */}
        <div className={`flex flex-wrap items-center justify-center gap-4 mt-8 transition-all duration-700`}>
          {saveSuccess ? (
             <div className="flex items-center gap-4 animate-fade-in">
               <div className="flex items-center gap-2 text-[#1DB954] font-bold">
                 <CheckCircle size={20} /> Saved to Library
               </div>
               {playlistUrl && playlistUrl !== '#' && (
                 <a href={playlistUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-[#1DB954] text-black px-6 py-3 rounded-full font-semibold hover:scale-105 transition-transform">
                   <ExternalLink size={18} /> Open in Spotify
                 </a>
               )}
               <button onClick={onCloseSuccess} className="text-white/40 hover:text-white px-4 py-2 transition-colors text-sm">
                 Dismiss
               </button>
             </div>
          ) : (
            <>
              {onSaveProfile && (
                <Magnetic disabled={isSaving}>
                  <button 
                    onClick={onSaveProfile} 
                    disabled={isSaving} 
                    className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full font-semibold transition-colors"
                    aria-label="Save playlist to your profile"
                  >
                    {isSaving ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Bookmark size={18} aria-hidden="true" />}
                    <span>Save to Profile</span>
                  </button>
                </Magnetic>
              )}
              
              <Magnetic disabled={isSaving}>
                {hasSpotifyAuth ? (
                  <button 
                    onClick={onSaveSpotify} 
                    disabled={isSaving} 
                    className="flex items-center gap-2 bg-[#1DB954] text-black px-6 py-3 rounded-full font-semibold hover:scale-105 transition-transform"
                    aria-label="Export playlist to Spotify"
                  >
                    {isSaving ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Save size={18} aria-hidden="true" />}
                    <span>Export to Spotify</span>
                  </button>
                ) : (
                  <button 
                    onClick={onSpotifyLogin} 
                    disabled={isSaving} 
                    className="flex items-center gap-2 bg-[#1DB954] text-black px-6 py-3 rounded-full font-semibold hover:scale-105 transition-transform"
                    aria-label="Connect your Spotify account"
                  >
                    <ExternalLink size={18} aria-hidden="true" />
                    <span>Connect Spotify to Export</span>
                  </button>
                )}
              </Magnetic>
            </>
          )}

          {onRegenerate && (
            <Magnetic disabled={isSaving}>
              <button 
                onClick={onRegenerate} 
                disabled={isSaving} 
                className="flex items-center gap-2 border border-white/20 hover:bg-white/10 text-white px-6 py-3 rounded-full font-semibold transition-colors"
                aria-label="Generate a new playlist"
              >
                <RefreshCw size={18} aria-hidden="true" />
                <span>Respin</span>
              </button>
            </Magnetic>
          )}
        </div>
      </div>

      <TrackList 
        tracks={tracks} 
        currentTrackIndex={currentTrackIndex} 
        isPlaying={isPlaying} 
        playTrack={playTrack} 
      />

    </div>
  );
}
