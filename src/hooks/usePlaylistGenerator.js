import { useState } from 'react';
import { buildPrompt } from '../lib/promptBuilder';

export const usePlaylistGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [llmResults, setLlmResults] = useState(null);

  const generateVibeProfile = async (formData) => {
    setIsGenerating(true);
    setError(null);
    
    try {
      const { systemContext, userQuery } = buildPrompt(formData);
      
      // Vercel Serverless Function URL
      const functionUrl = '/api/analyzeVibe';

      const requestBody = { systemContext, userQuery };

      let retries = 1;
      let delayMs = 1500;
      let lastErrorMsg = "";

      while (retries >= 0) {
        const res = await fetch(functionUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        });

        if (res.status === 429) {
          lastErrorMsg = "Rate limit exceeded.";
          if (retries > 0) {
            retries--;
            console.warn(`Backend Rate Limit Hit. Retrying in ${delayMs}ms...`);
            await new Promise(r => setTimeout(r, delayMs));
            continue;
          } else {
            break;
          }
        }

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          throw new Error(errorData.error?.message || errorData.error || `Backend Error: ${res.status} ${res.statusText}`);
        }

        const parsedResults = await res.json();
        setLlmResults(parsedResults);
        return parsedResults;
      }

      // If we exhaust retries and exit the loop, throw the last 429 error
      throw new Error(`Quota exceeded: ${lastErrorMsg}`);

    } catch (err) {
      console.error("Gemini API Error:", err);
      // Clean up the error message for the UI if it's a quota issue
      const userMessage = (err.message.includes('Quota') || err.message.includes('429'))
        ? "The AI is currently receiving too many requests. Please wait a moment and try again."
        : err.message;
      setError(userMessage);
      throw err;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generateVibeProfile,
    isGenerating,
    error,
    llmResults
  };
};
