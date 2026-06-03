let accessToken = null;
let publicAccessToken = null;
let publicTokenExpiry = 0;

export const setSpotifyAccessToken = (token) => {
  accessToken = token;
};

export const getSpotifyAccessToken = () => {
  return accessToken;
};

export const refreshSpotifyToken = async (refreshToken) => {
  const clientId = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
  if (!clientId) throw new Error("Missing Spotify Client ID");

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: clientId,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to refresh Spotify token');
  }

  return await response.json();
};

export const getPublicSpotifyToken = async () => {
  if (publicAccessToken && Date.now() < publicTokenExpiry) {
    return publicAccessToken;
  }

  const clientId = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
  const clientSecret = import.meta.env.VITE_SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Missing Spotify Client ID or Secret in .env.local");
  }

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': 'Basic ' + btoa(`${clientId}:${clientSecret}`)
    },
    body: 'grant_type=client_credentials'
  });

  if (!res.ok) {
    throw new Error('Failed to fetch public Spotify token');
  }

  const data = await res.json();
  publicAccessToken = data.access_token;
  publicTokenExpiry = Date.now() + (data.expires_in * 1000) - 60000; // Expire 1 min early for safety
  
  return publicAccessToken;
};

export const fetchSpotifyApi = async (endpoint, method = 'GET', body = null, usePublicToken = false) => {
  let tokenToUse = accessToken;

  if (usePublicToken || !accessToken) {
    try {
      tokenToUse = await getPublicSpotifyToken();
    } catch (err) {
      console.warn("Could not get public token, falling back to user token if exists.", err);
    }
  }

  if (!tokenToUse) {
    throw new Error('No Spotify access token available');
  }

  const options = {
    method,
    headers: {
      Authorization: `Bearer ${tokenToUse}`,
      'Content-Type': 'application/json',
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(`https://api.spotify.com/v1${endpoint}`, options);
  
  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    const apiMessage = errorData?.error?.message || errorData?.message || 'Unknown Error';
    throw new Error(`Spotify API error on ${method} ${endpoint}: ${res.status} - ${apiMessage}`, { cause: errorData });
  }

  return await res.json();
};

export const createSpotifyPlaylist = async (name, description, trackUris) => {
  if (!accessToken) throw new Error('No Spotify access token set');

  // Check if these are resilience mock tracks
  if (trackUris.some(uri => uri.includes('resilience-mock-id'))) {
    throw new Error("Cannot export this playlist. It contains mock tracks generated while the Spotify API was rate-limited. Please try regenerating later.");
  }

  // 1. Create playlist (using the new 2026 /me/playlists endpoint)
  const playlist = await fetchSpotifyApi(`/me/playlists`, 'POST', {
    name,
    description
  });

  // 2. Add tracks (using the new 2026 /items endpoint instead of /tracks)
  if (trackUris.length > 0) {
    await fetchSpotifyApi(`/playlists/${playlist.id}/items`, 'POST', {
      uris: trackUris
    });
  }

  return playlist;
};
