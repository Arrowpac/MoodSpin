# AI Playlist Generator 🎵

A premium, cinematic web application that uses Artificial Intelligence to translate your mood and vibes into fully curated Spotify playlists. Built with a focus on high-end aesthetics, smooth animations, and seamless Spotify integration.

## ✨ Features

- **AI Vibe Translation**: Describe your mood ("Sunday morning coffee", "Late night drive") and the Google Gemini AI will generate a custom tracklist that perfectly matches the vibe.
- **Direct Spotify Export**: Connect your Spotify account securely via OAuth and export the generated playlist directly to your library with a single click.
- **Cinematic UI/UX**: Features a highly polished, glassmorphism interface with subtle film grain, dynamic backgrounds, a custom magnetic cursor, and a fully animated vinyl turntable player.
- **Dual Authentication**: Secure login via Firebase (Google/Email) to save your generation history, running alongside Spotify's PKCE OAuth for playlist management.
- **Responsive Design**: Flawless experience across desktop, tablet, and mobile devices.
- **Secure Architecture**: Decoupled backend using Vercel Serverless Functions to ensure AI API keys are never exposed to the client.

## 🛠️ Technology Stack

**Frontend:**
- React 19 + Vite
- TailwindCSS v4 (Custom UI and responsive utilities)
- GSAP (GreenSock Animation Platform for the turntable and cursor)
- Split-Type (For dynamic typography animations)

**Backend / Services:**
- **Vercel Serverless Functions**: Securely handles the Google Gemini API requests.
- **Firebase**: Handles user authentication (Google Auth) and Firestore for saving user profiles and playlist history.
- **Spotify Web API**: Used for searching tracks, fetching album art, and generating playlists on the user's behalf.
- **Google Gemini 2.5 Flash**: The LLM engine powering the prompt-to-playlist logic.

## 🚀 Getting Started

### Prerequisites
- Node.js (v20+)
- A Firebase Project
- A Spotify Developer Dashboard Project
- A Google Gemini API Key

### Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/ai-playlist-generator.git
   cd ai-playlist-generator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env.local` file in the root directory and add the following keys:
   ```env
   # Spotify Credentials (Make sure to add your localhost to redirect URIs in Spotify Dashboard)
   VITE_SPOTIFY_CLIENT_ID=your_spotify_client_id
   VITE_SPOTIFY_CLIENT_SECRET=your_spotify_client_secret

   # Firebase Credentials
   VITE_FIREBASE_API_KEY=your_firebase_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   
   # Gemini API Key (ONLY for Vercel deployment/testing)
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Run the Development Server**
   ```bash
   npm run dev
   ```
   *Note: If you want to test the Vercel serverless functions locally, you will need to install the Vercel CLI (`npm i -g vercel`) and run `vercel dev` instead of `npm run dev`.*

## 🔒 Security Note
The frontend code **does not** contain the Gemini API key. The `api/analyzeVibe.js` file handles the AI generation securely on the server-side via Vercel. 

## 📝 License
This project is open-source and available under the MIT License.
