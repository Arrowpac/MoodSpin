import { useState, useEffect } from 'react';
import { setSpotifyAccessToken, fetchSpotifyApi } from '../lib/spotifyClient';
import { doc, setDoc, updateDoc, deleteField } from 'firebase/firestore';
import { db, auth } from '../lib/firebaseClient';

const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
const REDIRECT_URI = window.location.origin;
const SCOPES = 'playlist-modify-public playlist-modify-private user-read-private';

// PKCE Helper Functions
const generateRandomString = (length) => {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return values.reduce((acc, x) => acc + possible[x % possible.length], "");
};

const sha256 = async (plain) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  return window.crypto.subtle.digest('SHA-256', data);
};

const base64encode = (input) => {
  return btoa(String.fromCharCode(...new Uint8Array(input)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
};

let isExchanging = false;

export const useSpotifyAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [spotifyUser, setSpotifyUser] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchSpotifyApi('/me')
        .then(data => setSpotifyUser(data))
        .catch(err => console.error("Failed to fetch Spotify profile:", err));
    } else {
      setSpotifyUser(null);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    
    const storedToken = localStorage.getItem('spotify_access_token');
    const storedExpiry = localStorage.getItem('spotify_token_expiry');

    if (code) {
      // We have an auth code, exchange it for a token
      exchangeToken(code);
    } else if (storedToken && storedExpiry && new Date().getTime() < parseInt(storedExpiry)) {
      setSpotifyAccessToken(storedToken);
      setIsAuthenticated(true);
      setIsLoading(false);
    } else if (storedToken) {
      // Token expired
      logout();
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, []);

  const exchangeToken = async (code) => {
    if (isExchanging) return;
    isExchanging = true;

    try {
      const codeVerifier = localStorage.getItem('code_verifier');

      const response = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: CLIENT_ID,
          grant_type: 'authorization_code',
          code: code,
          redirect_uri: REDIRECT_URI,
          code_verifier: codeVerifier,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to exchange token');
      }

      const data = await response.json();
      const expiry = new Date().getTime() + parseInt(data.expires_in) * 1000;
      
      localStorage.setItem('spotify_access_token', data.access_token);
      localStorage.setItem('spotify_refresh_token', data.refresh_token);
      localStorage.setItem('spotify_token_expiry', expiry.toString());
      
      setSpotifyAccessToken(data.access_token);
      setIsAuthenticated(true);
      
      // Link to Firebase if user is logged in
      if (auth.currentUser && data.refresh_token) {
        try {
          await setDoc(doc(db, 'users', auth.currentUser.uid), {
            spotify_refresh_token: data.refresh_token
          }, { merge: true });
          console.log("Successfully linked Spotify account to Firebase profile.");
        } catch (linkErr) {
          console.error("Failed to link Spotify account to Firebase:", linkErr);
        }
      }

      window.dispatchEvent(new Event('spotify-auth-change'));
      
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (err) {
      console.error('Auth error:', err);
      logout();
    } finally {
      isExchanging = false;
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const handleAuthChange = () => {
      const storedToken = localStorage.getItem('spotify_access_token');
      setIsAuthenticated(!!storedToken);
    };

    window.addEventListener('spotify-auth-change', handleAuthChange);
    return () => window.removeEventListener('spotify-auth-change', handleAuthChange);
  }, []);

  const login = async () => {
    if (!CLIENT_ID || CLIENT_ID === 'your_spotify_client_id_here') {
      alert("Missing Spotify Client ID in .env.local!");
      return;
    }

    const codeVerifier = generateRandomString(64);
    const hashed = await sha256(codeVerifier);
    const codeChallenge = base64encode(hashed);

    window.localStorage.setItem('code_verifier', codeVerifier);

    const authUrl = new URL("https://accounts.spotify.com/authorize");
    authUrl.search = new URLSearchParams({
      response_type: 'code',
      client_id: CLIENT_ID,
      scope: SCOPES,
      code_challenge_method: 'S256',
      code_challenge: codeChallenge,
      redirect_uri: REDIRECT_URI,
      show_dialog: 'true', // Forces the dialog so users can switch accounts if needed
    }).toString();

    window.location.href = authUrl.toString();
  };

  const logout = async () => {
    localStorage.removeItem('spotify_access_token');
    localStorage.removeItem('spotify_refresh_token');
    localStorage.removeItem('spotify_token_expiry');
    localStorage.removeItem('code_verifier');
    setSpotifyAccessToken(null);
    setIsAuthenticated(false);
    setSpotifyUser(null);
    window.dispatchEvent(new Event('spotify-auth-change'));

    // Unlink from Firebase if user is logged in
    if (auth.currentUser) {
      try {
        await updateDoc(doc(db, 'users', auth.currentUser.uid), {
          spotify_refresh_token: deleteField()
        });
        console.log("Successfully unlinked Spotify account from Firebase profile.");
      } catch (unlinkErr) {
        // Might fail if the document doesn't exist, which is fine
        console.warn("Failed to unlink Spotify from Firebase (or already unlinked).", unlinkErr);
      }
    }
  };

  return { isAuthenticated, isLoading, login, logout, spotifyUser };
};
