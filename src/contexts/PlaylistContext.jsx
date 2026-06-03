import React, { createContext, useContext } from 'react';
import { usePlaylistState as usePlaylistStateHook } from '../hooks/usePlaylistState';

const PlaylistContext = createContext();

export const PlaylistProvider = ({ children }) => {
  const playlistState = usePlaylistStateHook();
  
  return (
    <PlaylistContext.Provider value={playlistState}>
      {children}
    </PlaylistContext.Provider>
  );
};

export const usePlaylistContext = () => {
  const context = useContext(PlaylistContext);
  if (context === undefined) {
    throw new Error('usePlaylistContext must be used within a PlaylistProvider');
  }
  return context;
};
