import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Disc3, LogOut, Play, Clock, Search, ChevronDown, MoreVertical, Edit2, Trash2, X, AlertTriangle, Share2 } from 'lucide-react';
import { db } from '../lib/firebaseClient';
import Magnetic from '../components/Magnetic';
import { useAuth } from '../contexts/AuthContext';
import { usePlaylistContext } from '../contexts/PlaylistContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';

export default function Library() {
  const { user, isLoading, setShowAuthModal } = useAuth();
  const [playlists, setPlaylists] = useState([]);
  
  // Customization States
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  
  // Management States
  const [openMenuId, setOpenMenuId] = useState(null);
  
  const [editingPlaylist, setEditingPlaylist] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const [deletingPlaylist, setDeletingPlaylist] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const { loadSavedPlaylist } = usePlaylistContext();
  const navigate = useNavigate();
  const { addToast } = useToast();

  useEffect(() => {
    const fetchPlaylists = async () => {
      if (!user) {
        setPlaylists([]);
        return;
      }
      try {
        const q = query(collection(db, 'playlists'), where('userId', '==', user.uid));
        const querySnapshot = await getDocs(q);
        const fetched = [];
        querySnapshot.forEach((d) => {
          fetched.push({ id: d.id, ...d.data() });
        });
        setPlaylists(fetched);
      } catch (error) {
        console.error("Error fetching playlists:", error);
      }
    };
    fetchPlaylists();
  }, [user]);

  const handlePlaylistClick = (playlist) => {
    loadSavedPlaylist(playlist);
    navigate('/');
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown Date';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
  };

  const toggleMenu = (e, id) => {
    e.stopPropagation();
    setOpenMenuId(openMenuId === id ? null : id);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingPlaylist) return;
    setIsUpdating(true);
    try {
      await updateDoc(doc(db, 'playlists', editingPlaylist.id), {
        name: editName,
        description: editDesc
      });
      setPlaylists(prev => prev.map(p => p.id === editingPlaylist.id ? { ...p, name: editName, description: editDesc } : p));
      setEditingPlaylist(null);
    } catch (err) {
      console.error("Error updating:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingPlaylist) return;
    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, 'playlists', deletingPlaylist.id));
      setPlaylists(prev => prev.filter(p => p.id !== deletingPlaylist.id));
      setDeletingPlaylist(null);
    } catch (err) {
      console.error("Error deleting:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleShare = async (e, id) => {
    e.stopPropagation();
    try {
      const url = `${window.location.origin}/shared/${id}`;
      await navigator.clipboard.writeText(url);
      addToast("Link copied to clipboard! Anyone with this link can view your playlist.", "success");
      setOpenMenuId(null);
    } catch (err) {
      console.error("Failed to copy:", err);
      addToast("Failed to copy link. Please try again.", "error");
    }
  };

  // Filter and sort the playlists
  const displayedPlaylists = playlists
    .filter(p => p.name?.toLowerCase().includes(searchQuery.toLowerCase()) || p.description?.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'newest') return (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0);
      if (sortBy === 'oldest') return (a.createdAt?.toMillis?.() || 0) - (b.createdAt?.toMillis?.() || 0);
      if (sortBy === 'az') return (a.name || '').localeCompare(b.name || '');
      if (sortBy === 'tracks') return (b.tracks?.length || 0) - (a.tracks?.length || 0);
      return 0;
    });

  if (isLoading) return null;

  return (
    <div className="relative z-20 min-h-screen flex flex-col p-4 md:p-8 pt-32 max-w-[1400px] mx-auto" onClick={() => setOpenMenuId(null)}>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-white mb-2">
            My <span className="font-serif italic text-white/50">Library</span>
          </h1>
          <p className="text-white/40 text-lg font-light tracking-wide">Your permanent collection of AI-synthesized soundscapes.</p>
        </div>
      </div>

      {user && playlists.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-4 mb-10 w-full animate-fade-in">
          <div className="relative flex-1">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/40" size={20} />
            <input 
              type="text" 
              placeholder="Search soundscapes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-full py-4 pl-14 pr-6 text-white placeholder:text-white/40 focus:outline-none focus:border-spotify-green/50 transition-colors backdrop-blur-md"
            />
          </div>
          <div className="relative min-w-[200px]">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full appearance-none bg-white/5 border border-white/10 rounded-full py-4 pl-6 pr-12 text-white focus:outline-none focus:border-spotify-green/50 transition-colors cursor-pointer backdrop-blur-md"
            >
              <option value="newest" className="bg-[#111]">Newest First</option>
              <option value="oldest" className="bg-[#111]">Oldest First</option>
              <option value="az" className="bg-[#111]">Alphabetical (A-Z)</option>
              <option value="tracks" className="bg-[#111]">Most Tracks</option>
            </select>
            <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" size={20} />
          </div>
        </div>
      )}

      {!user ? (
        <div className="flex-1 flex flex-col items-center justify-center border border-white/5 rounded-[3rem] bg-black/40 backdrop-blur-2xl p-16 text-center max-w-2xl mx-auto w-full relative overflow-hidden group">
          {/* Glowing Orb Background */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-spotify-green/20 rounded-full blur-[100px] pointer-events-none group-hover:bg-spotify-green/30 transition-colors duration-1000"></div>
          
          <div className="relative z-10 w-28 h-28 rounded-full bg-black/50 flex items-center justify-center mb-8 border border-white/10 shadow-2xl backdrop-blur-xl group-hover:scale-105 transition-transform duration-700">
            <Disc3 size={56} className="text-white/60 animate-[spin_10s_linear_infinite]" />
          </div>
          <h2 className="relative z-10 text-4xl font-bold text-white mb-4 tracking-tight">Unlock Your <span className="font-serif italic text-spotify-green">Library</span></h2>
          <p className="relative z-10 text-white/50 mb-10 font-light text-lg leading-relaxed max-w-md">Sign in to sync your generated playlists across all devices and keep them forever.</p>
          <Magnetic>
            <button 
              onClick={() => setShowAuthModal(true)}
              className="relative z-10 bg-white text-black px-12 py-5 rounded-full font-bold tracking-widest text-sm uppercase hover:scale-105 transition-transform shadow-[0_0_40px_rgba(255,255,255,0.15)] hover:shadow-[0_0_60px_rgba(255,255,255,0.25)]"
            >
              Sign In to View
            </button>
          </Magnetic>
        </div>
      ) : playlists.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center border border-white/5 rounded-[3rem] bg-black/40 backdrop-blur-2xl p-16 text-center max-w-2xl mx-auto w-full relative overflow-hidden group">
          {/* Glowing Orb Background */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-spotify-green/20 rounded-full blur-[100px] pointer-events-none group-hover:bg-spotify-green/30 transition-colors duration-1000"></div>
          
          <div className="relative z-10 w-28 h-28 rounded-full bg-black/50 flex items-center justify-center mb-8 border border-white/10 shadow-2xl backdrop-blur-xl group-hover:scale-105 transition-transform duration-700">
            <Disc3 size={56} className="text-white/60 animate-[spin_10s_linear_infinite]" />
          </div>
          <h2 className="relative z-10 text-4xl font-bold text-white mb-4 tracking-tight">Your Library is <span className="font-serif italic text-white/50">Empty</span></h2>
          <p className="relative z-10 text-white/50 mb-10 font-light text-lg leading-relaxed max-w-md">Head back to the Generator to synthesize your first soundscape and save it here.</p>
          <Magnetic>
            <button 
              onClick={() => navigate('/')}
              className="relative z-10 bg-spotify-green text-black px-12 py-5 rounded-full font-bold tracking-widest text-sm uppercase hover:scale-105 transition-transform flex items-center shadow-[0_0_40px_rgba(30,215,96,0.2)] hover:shadow-[0_0_60px_rgba(30,215,96,0.3)]"
            >
              Start Generating
            </button>
          </Magnetic>
        </div>
      ) : displayedPlaylists.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
           <Search size={48} className="text-white/20 mb-6" />
           <h2 className="text-2xl font-bold text-white mb-2">No results found</h2>
           <p className="text-white/50">Try adjusting your search query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {displayedPlaylists.map(playlist => (
            <div 
              key={playlist.id} 
              onClick={() => handlePlaylistClick(playlist)}
              className="group relative rounded-[2.5rem] p-4 bg-gradient-to-b from-white/10 to-white/5 border border-white/10 hover:border-spotify-green/50 hover:shadow-[0_20px_60px_rgba(30,215,96,0.1)] transition-all duration-500 cursor-pointer overflow-visible backdrop-blur-xl flex flex-col"
            >
              {/* Action Menu Button (Three Dots) */}
              <div className="absolute top-6 right-6 z-10">
                <button 
                  onClick={(e) => toggleMenu(e, playlist.id)}
                  className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white/70 hover:text-white hover:bg-black/60 transition-all border border-white/10"
                >
                  <MoreVertical size={20} />
                </button>
                
                {openMenuId === playlist.id && (
                  <div className="absolute right-0 mt-2 w-48 bg-[#181818] border border-white/10 rounded-2xl shadow-2xl overflow-hidden py-2 animate-scale-in origin-top-right z-50">
                    <button 
                      onClick={(e) => handleShare(e, playlist.id)}
                      className="w-full text-left px-4 py-3 text-sm text-white/70 hover:text-white hover:bg-white/5 flex items-center gap-3 transition-colors"
                    >
                      <Share2 size={16} /> Share Link
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setEditingPlaylist(playlist); setEditName(playlist.name); setEditDesc(playlist.description); setOpenMenuId(null); }}
                      className="w-full text-left px-4 py-3 text-sm text-white/70 hover:text-white hover:bg-white/5 flex items-center gap-3 transition-colors"
                    >
                      <Edit2 size={16} /> Edit Details
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setDeletingPlaylist(playlist); setOpenMenuId(null); }}
                      className="w-full text-left px-4 py-3 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 flex items-center gap-3 transition-colors"
                    >
                      <Trash2 size={16} /> Delete
                    </button>
                  </div>
                )}
              </div>

              {/* Image Collage */}
              <div className="w-full aspect-square rounded-[2rem] overflow-hidden mb-6 relative bg-black/50 border border-white/5 shadow-inner">
                <div className="grid grid-cols-2 grid-rows-2 w-full h-full gap-1 p-1">
                  {Array(4).fill(null).map((_, i) => {
                    const track = playlist.tracks?.[i];
                    const imageUrl = track?.album?.images?.[0]?.url;
                    return (
                      <div key={i} className="bg-white/5 w-full h-full rounded-[1rem] overflow-hidden flex items-center justify-center relative">
                        {imageUrl ? (
                          <img src={imageUrl} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500 group-hover:scale-110" style={{ transitionDuration: `${500 + i * 100}ms` }} />
                        ) : (
                          <Disc3 className="text-white/10 w-8 h-8" />
                        )}
                      </div>
                    )
                  })}
                </div>
                
                {/* Play Overlay */}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px] pointer-events-none">
                  <div className="w-20 h-20 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-[0_0_40px_rgba(30,215,96,0.5)] scale-75 group-hover:scale-100 transition-transform duration-500 delay-75 ease-out">
                    <Play className="ml-1" size={36} />
                  </div>
                </div>
              </div>

              {/* Text Content */}
              <div className="px-3 pb-3 flex-1 flex flex-col pointer-events-none">
                <h3 className="text-2xl font-bold text-white mb-2 line-clamp-1 group-hover:text-spotify-green transition-colors">{playlist.name}</h3>
                <p className="text-sm text-white/50 font-light leading-relaxed line-clamp-2 flex-1 mb-6">{playlist.description}</p>
                
                <div className="flex items-center justify-between border-t border-white/10 pt-4 mt-auto">
                  <div className="flex items-center gap-2 text-white/40">
                    <Clock size={14} />
                    <span className="text-xs font-mono tracking-wider">{formatDate(playlist.createdAt)}</span>
                  </div>
                  <span className="text-xs font-bold bg-white/10 px-3 py-1.5 rounded-full text-white/80 border border-white/5">{playlist.tracks?.length || 0} Tracks</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingPlaylist && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setEditingPlaylist(null)}></div>
          <div className="relative bg-[#111] border border-white/10 p-10 rounded-[2.5rem] w-full max-w-lg shadow-2xl animate-scale-in">
            <button onClick={() => setEditingPlaylist(null)} className="absolute top-8 right-8 text-white/40 hover:text-white transition-colors">
              <X size={24} />
            </button>
            <h3 className="text-3xl font-bold text-white mb-8">Edit <span className="font-serif italic text-white/50">Details</span></h3>
            
            <form onSubmit={handleEditSubmit} className="space-y-6">
              <div>
                <label className="block text-xs uppercase tracking-widest text-white/40 mb-3 font-semibold">Playlist Name</label>
                <input required type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white font-bold text-lg focus:outline-none focus:border-spotify-green transition-colors" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-white/40 mb-3 font-semibold">Description</label>
                <textarea required rows="4" value={editDesc} onChange={e => setEditDesc(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white text-sm font-light leading-relaxed focus:outline-none focus:border-spotify-green transition-colors resize-none"></textarea>
              </div>
              <div className="pt-4 flex gap-4">
                <button type="button" onClick={() => setEditingPlaylist(null)} className="flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-4 rounded-full transition-colors">
                  Cancel
                </button>
                <button disabled={isUpdating} type="submit" className="flex-1 bg-spotify-green text-black font-bold py-4 rounded-full hover:scale-[1.02] transition-transform flex justify-center items-center shadow-[0_0_30px_rgba(30,215,96,0.2)]">
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deletingPlaylist && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setDeletingPlaylist(null)}></div>
          <div className="relative bg-[#111] border border-red-500/30 p-10 rounded-[2.5rem] w-full max-w-md shadow-2xl animate-scale-in text-center">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_40px_rgba(239,68,68,0.2)]">
              <AlertTriangle className="text-red-500" size={40} />
            </div>
            <h3 className="text-3xl font-bold text-white mb-4">Delete Playlist?</h3>
            <p className="text-white/50 mb-10 font-light text-lg leading-relaxed">
              Are you sure you want to permanently delete <span className="text-white font-medium">"{deletingPlaylist.name}"</span>? This action cannot be undone.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button onClick={() => setDeletingPlaylist(null)} className="flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-4 rounded-full transition-colors">
                Cancel
              </button>
              <button onClick={handleDelete} disabled={isDeleting} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-full transition-colors shadow-[0_0_30px_rgba(239,68,68,0.3)]">
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
