import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Cursor from './components/Cursor';
import Generator from './pages/Generator';
import Library from './pages/Library';
import { AudioLines, AlertTriangle } from 'lucide-react';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthModal from './components/AuthModal';

import { useSpotifyAuth } from './hooks/useSpotifyAuth';

function Navigation() {
  const location = useLocation();
  const { user, setShowAuthModal, logout: logoutFirebase } = useAuth();
  const { isAuthenticated: isSpotifyConnected, spotifyUser, logout: logoutSpotify } = useSpotifyAuth();
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  
  return (
    <nav className="absolute top-4 left-4 right-4 md:top-10 md:left-10 md:right-10 z-50 flex flex-col md:flex-row justify-between items-center md:items-start gap-4 md:gap-0 pointer-events-none">
      {/* Left side links */}
      <div className="flex items-center gap-6 pointer-events-auto">
        <Link 
          to="/" 
          className={`flex items-center gap-2 text-sm font-bold tracking-widest uppercase transition-colors ${location.pathname === '/' ? 'text-white' : 'text-white/50 hover:text-white'}`}
        >
          <AudioLines size={18} className="text-spotify-green" />
          Generator
        </Link>
        <Link 
          to="/library" 
          className={`text-sm font-bold tracking-widest uppercase transition-colors ${location.pathname === '/library' ? 'text-white' : 'text-white/50 hover:text-white'}`}
        >
          My Library
        </Link>
      </div>

      {/* Right side auth */}
      <div className="pointer-events-auto flex flex-col items-end gap-3 sm:flex-row sm:items-center">
        
        {/* SPOTIFY STATUS PILL */}
        {isSpotifyConnected && (
          <div className="flex items-center gap-4 bg-white/5 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md animate-fade-in">
            <div className="flex items-center gap-3">
              {spotifyUser?.images?.[0]?.url ? (
                <img src={spotifyUser.images[0].url} alt="Spotify" className="w-8 h-8 rounded-full border border-white/20" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#1DB954] flex items-center justify-center text-black font-bold text-sm">
                  {spotifyUser?.display_name?.charAt(0) || 'S'}
                </div>
              )}
              <span className="text-sm font-medium text-[#1DB954] pr-4 border-r border-white/10">
                {spotifyUser?.display_name || 'Spotify'}
              </span>
            </div>
            <button 
              onClick={() => setShowDisconnectModal(true)} 
              className="text-white/50 hover:text-red-400 transition-colors text-xs font-bold uppercase tracking-widest"
            >
              Disconnect
            </button>
          </div>
        )}

        {/* FIREBASE AUTH PILL */}
        {user ? (
          <div className="flex items-center gap-4 bg-white/5 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md">
            {user.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full border border-white/20" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-spotify-green flex items-center justify-center text-black font-bold text-sm">
                {user.displayName ? user.displayName.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="text-sm font-medium text-white/80 pr-4 border-r border-white/10">
              {user.displayName ? user.displayName.split(' ')[0] : user.email?.split('@')[0]}
            </span>
            <button onClick={logoutFirebase} className="text-white/50 hover:text-red-400 transition-colors text-xs font-bold uppercase tracking-widest">
              Logout
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setShowAuthModal(true)}
            className="bg-white/10 hover:bg-white/20 text-white border border-white/10 px-6 py-2.5 rounded-full text-sm font-bold tracking-widest uppercase transition-colors"
          >
            Login
          </button>
        )}
      </div>

      {/* DISCONNECT CONFIRMATION MODAL */}
      {showDisconnectModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 pointer-events-auto">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setShowDisconnectModal(false)}></div>
          <div className="relative bg-[#111] border border-red-500/30 p-10 rounded-[2.5rem] w-full max-w-md shadow-2xl animate-scale-in text-center">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_40px_rgba(239,68,68,0.2)]">
              <AlertTriangle className="text-red-500" size={40} />
            </div>
            <h3 className="text-3xl font-bold text-white mb-4">Disconnect Spotify?</h3>
            <p className="text-white/50 mb-10 font-light text-lg leading-relaxed">
              Are you sure you want to disconnect your Spotify account? You will need to log back in to save playlists.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button onClick={() => setShowDisconnectModal(false)} className="flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-4 rounded-full transition-colors">
                Cancel
              </button>
              <button onClick={() => { logoutSpotify(); setShowDisconnectModal(false); }} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-full transition-colors shadow-[0_0_30px_rgba(239,68,68,0.3)]">
                Yes, Disconnect
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

import { ErrorBoundary } from './components/ErrorBoundary';
import { PlaylistProvider } from './contexts/PlaylistContext';
import { ToastProvider } from './contexts/ToastContext';
import AnimatedBackground from './components/AnimatedBackground';
import SharedPlaylist from './pages/SharedPlaylist';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';

function App() {
  return (
    <Router>
      <ErrorBoundary>
        <ToastProvider>
          <AuthProvider>
            <PlaylistProvider>
              <Cursor />
              
              <AnimatedBackground />

              <Navigation />
              <AuthModal />

              <Routes>
                <Route path="/" element={<Generator />} />
                <Route path="/library" element={<Library />} />
                <Route path="/shared/:id" element={<SharedPlaylist />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms-of-service" element={<TermsOfService />} />
              </Routes>
            </PlaylistProvider>
          </AuthProvider>
        </ToastProvider>
      </ErrorBoundary>
    </Router>
  );
}

export default App;
