import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebaseClient';
import { Disc3, Share2, ExternalLink } from 'lucide-react';
import PlaylistPreview from '../components/PlaylistPreview';
import { useSpotifyAuth } from '../hooks/useSpotifyAuth';
import { usePlaylistContext } from '../contexts/PlaylistContext';
import Magnetic from '../components/Magnetic';
import { useToast } from '../contexts/ToastContext';

export default function SharedPlaylist() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  
  const [playlist, setPlaylist] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { isAuthenticated, login, logout } = useSpotifyAuth();
  const { savePlaylistToSpotify, isSaving, saveSuccess, closeSaveModal, playlistUrl } = usePlaylistContext();

  useEffect(() => {
    const fetchPlaylist = async () => {
      try {
        const docRef = doc(db, 'playlists', id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setPlaylist({ id: docSnap.id, ...docSnap.data() });
        } else {
          setError('Playlist not found. The link might be broken or the creator may have deleted it.');
        }
      } catch (err) {
        console.error("Error fetching shared playlist:", err);
        setError('Failed to load playlist. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchPlaylist();
  }, [id]);

  const handleSaveToSpotify = async () => {
    savePlaylistToSpotify(playlist.tracks, { name: playlist.name, description: playlist.description });
  };

  if (isLoading) {
    return (
      <main className="relative z-20 min-h-screen flex items-center justify-center p-4">
        <div className="flex flex-col items-center animate-pulse">
          <Disc3 size={48} className="text-white/20 animate-spin mb-4" />
          <p className="text-white/40 font-mono tracking-widest uppercase text-sm">Loading Soundscape...</p>
        </div>
      </main>
    );
  }

  if (error || !playlist) {
    return (
      <main className="relative z-20 min-h-screen flex items-center justify-center p-4">
        <div className="flex flex-col items-center text-center max-w-lg bg-black/40 backdrop-blur-xl border border-white/10 p-12 rounded-[3rem]">
          <Disc3 size={48} className="text-red-500/50 mb-6" />
          <h2 className="text-3xl font-serif italic text-white mb-4">Record Not Found</h2>
          <p className="text-white/60 mb-8 leading-relaxed font-light">{error}</p>
          <Magnetic>
            <button onClick={() => navigate('/')} className="bg-white text-black px-8 py-4 rounded-full font-bold tracking-wide hover:scale-105 transition-transform">
              Go to Generator
            </button>
          </Magnetic>
        </div>
      </main>
    );
  }

  return (
    <main className="relative z-20 min-h-screen flex flex-col p-4 md:p-8 overflow-y-auto overflow-x-hidden custom-scrollbar">
      
      <header className="absolute top-6 right-6 md:top-10 md:right-10 z-50 flex gap-4">
        {!isAuthenticated ? (
          <button onClick={login} className="text-xs font-semibold tracking-widest uppercase text-white/50 hover:text-white transition-colors">
            Connect Spotify
          </button>
        ) : (
          <button onClick={logout} className="text-xs font-semibold tracking-widest uppercase text-spotify-green hover:text-white transition-colors">
            Disconnect Spotify
          </button>
        )}
      </header>

      <section className="flex-1 flex flex-col items-center justify-center w-full max-w-7xl mx-auto h-full pt-20 pb-10">
        
        {/* Shared Header */}
        <div className="text-center mb-8 animate-fade-in">
          <p className="text-sm font-semibold tracking-widest uppercase text-white/40 mb-2 flex items-center justify-center gap-2">
            <Share2 size={14} /> Shared by {playlist.creatorName || 'Anonymous'}
          </p>
        </div>

        <PlaylistPreview 
          tracks={playlist.tracks} 
          metadata={{ name: playlist.name, description: playlist.description }} 
          onRegenerate={null} // Hide the respin button
          onSaveSpotify={handleSaveToSpotify}
          onSaveProfile={null} // Hide the save to profile button, they can just export to Spotify
          isSaving={isSaving}
          saveSuccess={saveSuccess}
          onCloseSuccess={closeSaveModal}
          playlistUrl={playlistUrl}
          hasSpotifyAuth={isAuthenticated}
          onSpotifyLogin={login}
        />
        
        {/* Create Your Own CTA */}
        <div className="mt-16 text-center animate-fade-in delay-500">
          <p className="text-white/40 mb-4 font-light text-sm">Want to generate your own synesthesia mix?</p>
          <Magnetic>
            <button onClick={() => navigate('/')} className="text-xs font-bold tracking-widest uppercase text-white bg-white/10 hover:bg-white/20 px-6 py-3 rounded-full border border-white/10 transition-colors">
              Start Generating
            </button>
          </Magnetic>
        </div>
      </section>
    </main>
  );
}
