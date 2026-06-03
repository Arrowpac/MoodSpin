import { fetchSpotifyApi } from './spotifyClient';

/**
 * Generates beautiful mock Spotify tracks based purely on Gemini's text suggestions.
 * This is "Resilience Mode" for when the Spotify API blocks requests (403/429).
 */
const generateResilienceTracks = (suggestions, targetCount) => {
  const tracks = [];
  const max = Math.min(suggestions.length, targetCount);
  
  for (let i = 0; i < max; i++) {
    const sug = suggestions[i];
    const trackName = sug.track || sug.title || sug.name || sug.song || `Track ${i + 1}`;
    const artistName = sug.artist || sug.artistName || sug.author || `Artist ${i + 1}`;
    
    tracks.push({
      id: `resilience-mock-id-${i}`,
      name: trackName,
      artists: [{ name: artistName }],
      album: {
        name: `${trackName} - Single`,
        images: [{ url: '' }] // Empty URL will trigger the default Disc3 icon in the UI
      },
      duration_ms: Math.floor(Math.random() * 120000) + 120000, // Random duration between 2-4 mins
      isResilienceMock: true
    });
  }
  
  return tracks;
};

/**
 * Core engine that combines LLM logic with Spotify API to generate the final playlist tracks.
 * Note: Spotify officially deprecated the /recommendations endpoint in late 2024 (returns 404), 
 * so we now rely 100% on the LLM to generate the full tracklist and just use /search to resolve the IDs.
 * 
 * @param {Object} llmResults - The combined output from Gemini
 * @param {number} targetCount - How many tracks the user wants
 * @returns {Array} List of Spotify track objects
 */
export const generatePlaylistTracks = async (llmResults, targetCount = 20) => {
  if (!llmResults || !llmResults.trackSuggestions) {
    throw new Error('Missing LLM results');
  }

  try {
    const resolvedTracks = [];
    const max = Math.min(llmResults.trackSuggestions.length, targetCount);

    // Search for each track suggested by Gemini
    for (let i = 0; i < max; i++) {
      const suggestion = llmResults.trackSuggestions[i];
      const trackName = suggestion.track || suggestion.title || suggestion.name || suggestion.song || '';
      const artistName = suggestion.artist || suggestion.artistName || suggestion.author || '';
      
      if (!trackName) continue;

      try {
        const query = encodeURIComponent(`${trackName} ${artistName}`.trim());
        const searchRes = await fetchSpotifyApi(`/search?q=${query}&type=track&limit=1`);
        
        if (searchRes.tracks?.items?.length > 0) {
          resolvedTracks.push(searchRes.tracks.items[0]);
        }
      } catch (error) {
        console.warn(`Failed to find track: ${trackName} by ${artistName}`, error);
        // Fail fast on critical API errors like 403 (Premium required)
        if (error.message?.includes('403') || error.message?.includes('401') || error.message?.includes('429')) {
          throw error;
        }
      }
    }

    if (resolvedTracks.length === 0) {
      throw new Error(`Could not resolve any tracks on Spotify. Gemini suggested: ${JSON.stringify(llmResults.trackSuggestions.slice(0, 3))}`);
    }

    return resolvedTracks;

  } catch (error) {
    const isResilienceTrigger = error.message?.includes('403') || error.message?.includes('429') || error.message?.includes('401');
    
    if (isResilienceTrigger) {
      console.warn('Spotify API blocked the request. Falling back to Resilience Mode mock data!', error);
      return generateResilienceTracks(llmResults.trackSuggestions, targetCount);
    }

    console.error('Spotify API failed:', error);
    throw error;
  }
};
