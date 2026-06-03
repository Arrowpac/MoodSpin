import React, { useState } from 'react';
import AnimatedBackground from '../components/AnimatedBackground';
import MoodInput from '../components/MoodInput';
import PlaylistPreview from '../components/PlaylistPreview';
import SkeletonPreview from '../components/PlaylistPreview/SkeletonPreview';
import { usePlaylistContext } from '../contexts/PlaylistContext';
import { useSpotifyAuth } from '../hooks/useSpotifyAuth';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import Magnetic from '../components/Magnetic';

export default function Generator() {
  const { startGeneration, clearPlaylist, savePlaylistToSpotify, savePlaylistToProfile, closeSaveModal, isProcessing, isSaving, saveSuccess, playlistUrl, statusMessage, error, tracks, playlistMetadata } = usePlaylistContext();
  const { isAuthenticated, isLoading, login } = useSpotifyAuth();
  const { addToast } = useToast();
  const { user, setShowAuthModal } = useAuth();
  
  const handleGenerate = async (data) => {
    console.log("Starting generation pipeline...");
    await startGeneration(data);
  };

  React.useEffect(() => {
    if (error) {
      addToast(error, 'error');
    }
  }, [error, addToast]);

  const formatName = (userObj) => {
    if (userObj.displayName) return userObj.displayName;
    if (userObj.email) {
      const parts = userObj.email.split('@')[0].split(/[._-]/);
      return parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
    }
    return 'Anonymous';
  };

  const handleSaveToProfile = async () => {
    if (!user) {
      setShowAuthModal(true);
    } else {
      await savePlaylistToProfile(user.uid, formatName(user));
    }
  };

  return (
    <main className="relative z-20 min-h-screen flex flex-col p-4 md:p-8 overflow-y-auto overflow-x-hidden custom-scrollbar">

      {/* Content Area */}
      <section className={`flex-1 flex flex-col items-center w-full max-w-[1600px] mx-auto h-full transition-all duration-1000 ${tracks.length > 0 ? 'justify-center pt-0' : 'justify-start pt-24 md:pt-32'}`}>
        
        {isProcessing ? (
          <SkeletonPreview statusMessage={statusMessage} />
        ) : tracks && tracks.length > 0 ? (
          <PlaylistPreview  
            tracks={tracks} 
            metadata={playlistMetadata} 
            onRegenerate={clearPlaylist}
            onSaveSpotify={savePlaylistToSpotify}
            onSaveProfile={handleSaveToProfile}
            isSaving={isSaving}
            saveSuccess={saveSuccess}
            onCloseSuccess={closeSaveModal}
            playlistUrl={playlistUrl}
            hasSpotifyAuth={isAuthenticated}
            onSpotifyLogin={login}
          />
        ) : (
          <div className="w-full flex flex-col items-center justify-center relative px-4 pt-4 pb-20">
            {/* MOOD INPUT (Now contains Hero) */}
            <div className="w-full max-w-3xl relative z-10">
              {error && (
                <div className="absolute -top-16 left-0 right-0 mx-auto w-full bg-red-900/50 border border-red-500/50 text-red-200 px-6 py-3 rounded-xl text-center text-sm font-medium z-50 animate-fade-in backdrop-blur-md shadow-xl">
                  {error}
                </div>
              )}
              <MoodInput 
                onGenerate={handleGenerate} 
                isProcessing={isProcessing} 
                statusMessage={statusMessage} 
              />
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
