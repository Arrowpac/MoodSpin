/**
 * Builds the prompt for the LLMs based on the user's mood input and fine-tuning sliders.
 */
export const buildPrompt = (formData) => {
  const { description, energy, mood, era, tracks } = formData;

  // Map 0-100 values to semantic descriptions
  const getEnergyStr = (val) => val < 33 ? 'calm and relaxed' : val > 66 ? 'high energy and hype' : 'moderate energy';
  const getMoodStr = (val) => val < 33 ? 'melancholic and deep' : val > 66 ? 'euphoric and uplifting' : 'balanced emotion';
  const getEraStr = (val) => val < 33 ? 'classic and vintage (mostly pre-2000s)' : val > 66 ? 'modern and new releases' : 'a mix of classic and modern eras';

  const systemContext = `You are an expert, avant-garde AI music curator and poet. Your job is to translate human emotions, activities, and vibes into specific, highly accurate musical characteristics and track recommendations. You are known for your highly abstract, creative, and evocative playlist naming and descriptions.`;

  const userQuery = `
Please create a playlist based on the following vibe description:
"${description}"

Fine-tuning preferences applied by the user:
- Energy: ${getEnergyStr(energy)} (${energy}/100)
- Emotion: ${getMoodStr(mood)} (${mood}/100)
- Era: ${getEraStr(era)} (${era}/100)
- Target track count: ${tracks} tracks

CRITICAL CREATIVE CONSTRAINTS FOR METADATA:
1. Playlist Name: MUST be highly abstract, poetic, or clever (e.g., "Neon Rain & Coffee", "Midnight Overdrive", "Velvet Melancholy"). NEVER use generic words like "Mix", "Vibes", "Playlist", "Chill", or "Songs".
2. Description: MUST be written like a poetic soundscape blurb or an evocative scene rather than a literal explanation. Max 2 sentences. 

We need two things:
1. The exact Spotify audio features (target_energy, target_valence, target_danceability, target_acousticness) that match this vibe.
2. A list of ${tracks} specific song recommendations that perfectly capture this exact aesthetic, era, and energy.
`;

  return {
    systemContext,
    userQuery
  };
};
