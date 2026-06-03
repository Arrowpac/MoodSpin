const { OpenAI } = require('openai');

exports.suggestTracks = async (req, res, apiKey) => {
  try {
    const { systemContext, userQuery } = req.body;

    if (!systemContext || !userQuery) {
      return res.status(400).json({ error: 'Missing systemContext or userQuery' });
    }

    const openai = new OpenAI({
      apiKey: apiKey,
    });

    const prompt = `${systemContext}\n\nTask: Based on this vibe, suggest specific artists and track names that fit perfectly. Also provide genre and era reasoning.\n\n${userQuery}\n\nRespond ONLY with a valid JSON object in this format:\n{\n  "reasoning": "string explaining genre/era choices",\n  "suggestions": [\n    { "artist": "string", "track": "string" }\n  ]\n}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const parsed = JSON.parse(completion.choices[0].message.content);
    res.json(parsed);

  } catch (error) {
    console.error('GPT-4o API error:', error);
    res.status(500).json({ error: 'Failed to generate suggestions with GPT-4o' });
  }
};
