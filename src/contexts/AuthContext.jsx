import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebaseClient';
import { useToast } from './ToastContext';

import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebaseClient';
import { refreshSpotifyToken, setSpotifyAccessToken } from '../lib/spotifyClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
      
      if (currentUser) {
        setShowAuthModal(false);
        
        // Attempt to pull persistent Spotify connection
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userSnap = await getDoc(userDocRef);
          
          if (userSnap.exists()) {
            const userData = userSnap.data();
            if (userData.spotify_refresh_token) {
              console.log("Found linked Spotify account. Restoring session...");
              try {
                const data = await refreshSpotifyToken(userData.spotify_refresh_token);
                const expiry = new Date().getTime() + parseInt(data.expires_in) * 1000;
                
                localStorage.setItem('spotify_access_token', data.access_token);
                if (data.refresh_token) {
                  localStorage.setItem('spotify_refresh_token', data.refresh_token);
                }
                localStorage.setItem('spotify_token_expiry', expiry.toString());
                
                setSpotifyAccessToken(data.access_token);
                window.dispatchEvent(new Event('spotify-auth-change'));
              } catch (refreshErr) {
                console.error("Failed to refresh persistent Spotify token:", refreshErr);
              }
            }
          }
        } catch (err) {
          console.error("Failed to fetch user document for Spotify sync:", err);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      addToast("Successfully logged in with Google!", "success");
    } catch (error) {
      console.error("Google Sign-In failed:", error);
      addToast(`Login failed: ${error.message}`, "error");
    }
  };

  const loginWithEmail = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      addToast("Successfully logged in!", "success");
    } catch (error) {
      console.error("Email Login failed:", error);
      addToast(`Login failed: ${error.message}`, "error");
      throw error;
    }
  };

  const registerWithEmail = async (email, password, firstName) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      // Update the user's profile with their first name
      await updateProfile(result.user, {
        displayName: firstName
      });
      // Force an update to the user state to reflect the new displayName immediately
      setUser({ ...result.user, displayName: firstName });
      addToast("Successfully registered!", "success");
    } catch (error) {
      console.error("Registration failed:", error);
      addToast(`Registration failed: ${error.message}`, "error");
      throw error;
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      addToast("Successfully logged out.", "success");
    } catch (error) {
      console.error("Sign-Out failed:", error);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      showAuthModal,
      setShowAuthModal,
      loginWithGoogle,
      loginWithEmail,
      registerWithEmail,
      logout: handleLogout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
