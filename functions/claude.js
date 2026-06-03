const { Anthropic } = require('@anthropic-ai/sdk');

exports.analyzeMood = async (req, res, apiKey) => {
  try {
    const { systemContext, userQuery } = req.body;

    if (!systemContext || !userQuery) {
      return res.status(400).json({ error: 'Missing systemContext or userQuery' });
    }

    const anthropic = new Anthropic({
      apiKey: apiKey,
    });

    const prompt = `${systemContext}\n\nTask: Extract the exact Spotify audio features (target_energy, target_valence, target_danceability, target_acousticness) and a Playlist Name and Description based on this vibe:\n\n${userQuery}\n\nRespond ONLY with a valid JSON object in this format:\n{\n  "audioFeatures": {\n    "target_energy": 0.0-1.0,\n    "target_valence": 0.0-1.0,\n    "target_danceability": 0.0-1.0,\n    "target_acousticness": 0.0-1.0\n  },\n  "playlistMetadata": {\n    "name": "string",\n    "description": "string"\n  }\n}`;

    const message = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1024,
      temperature: 0.7,
      messages: [
        { role: "user", content: prompt }
      ]
    });

    const responseText = message.content[0].text;
    
    // Attempt to parse JSON from the response
    let jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        res.json(parsed);
    } else {
        throw new Error("Failed to parse JSON from Claude response");
    }

  } catch (error) {
    console.error('Claude API error:', error);
    res.status(500).json({ error: 'Failed to analyze mood with Claude' });
  }
};
