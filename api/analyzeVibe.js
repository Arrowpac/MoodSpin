import { GoogleGenerativeAI } from '@google/generative-ai';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { systemContext, userQuery } = req.body;

    if (!systemContext || !userQuery) {
      return res.status(400).json({ error: 'Missing systemContext or userQuery' });
    }

    // Check if the API key is set in Vercel
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
    }

    // Initialize Gemini with the securely stored API key in Vercel env
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `${systemContext}\n\nTask: Based on this vibe, extract the exact Spotify audio features (target_energy, target_valence, target_danceability, target_acousticness), a Playlist Name, a Description, AND suggest specific artists and track names that fit perfectly.\n\n${userQuery}\n\nRespond ONLY with a valid JSON object in this EXACT format, with no markdown formatting or extra text:\n{\n  "audioFeatures": {\n    "target_energy": 0.0-1.0,\n    "target_valence": 0.0-1.0,\n    "target_danceability": 0.0-1.0,\n    "target_acousticness": 0.0-1.0\n  },\n  "playlistMetadata": {\n    "name": "string",\n    "description": "string"\n  },\n  "genreEraReasoning": "string explaining genre/era choices",\n  "trackSuggestions": [\n    { "artist": "string", "track": "string" }\n  ]\n}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Clean up potential markdown formatting from Gemini
    const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const parsed = JSON.parse(cleanedText);
    res.status(200).json(parsed);

  } catch (error) {
    console.error('Gemini API error:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze vibe with Gemini' });
  }
}
