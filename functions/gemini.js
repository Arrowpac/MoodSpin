const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.analyzeVibe = async (req, res, apiKey) => {
  try {
    const { systemContext, userQuery } = req.body;

    if (!systemContext || !userQuery) {
      return res.status(400).json({ error: 'Missing systemContext or userQuery' });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `${systemContext}\n\nTask: Based on this vibe, extract the exact Spotify audio features (target_energy, target_valence, target_danceability, target_acousticness), a Playlist Name, a Description, AND suggest specific artists and track names that fit perfectly.\n\n${userQuery}\n\nRespond ONLY with a valid JSON object in this EXACT format, with no markdown formatting or extra text:\n{\n  "audioFeatures": {\n    "target_energy": 0.0-1.0,\n    "target_valence": 0.0-1.0,\n    "target_danceability": 0.0-1.0,\n    "target_acousticness": 0.0-1.0\n  },\n  "playlistMetadata": {\n    "name": "string",\n    "description": "string"\n  },\n  "genreEraReasoning": "string explaining genre/era choices",\n  "trackSuggestions": [\n    { "artist": "string", "track": "string" }\n  ]\n}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Clean up potential markdown formatting
    const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const parsed = JSON.parse(cleanedText);
    res.json(parsed);

  } catch (error) {
    console.error('Gemini API error:', error);
    res.status(500).json({ error: 'Failed to analyze vibe with Gemini' });
  }
};
