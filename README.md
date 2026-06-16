<div align="center">
  <img src="public/favicon.svg" alt="MoodSpin Logo" width="120" />
  <h1>🎶 MoodSpin</h1>
  <p><strong>A Cinematic AI-Driven Music Curation Platform</strong></p>
  <p>
    <img src="https://img.shields.io/badge/React-19.2-blue?style=for-the-badge&logo=react" alt="React" />
    <img src="https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind-4.3-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Firebase-Auth-FFCA28?style=for-the-badge&logo=firebase" alt="Firebase" />
    <img src="https://img.shields.io/badge/Spotify_API-1ED760?style=for-the-badge&logo=spotify" alt="Spotify" />
    <img src="https://img.shields.io/badge/Gemini_2.5-Flash-8E75B2?style=for-the-badge&logo=google" alt="Gemini" />
  </p>
</div>

---

## 🌟 Overview

**MoodSpin** is a premium, full-stack web application that translates natural language mood descriptions into highly curated, exportable Spotify playlists. By leveraging the power of Google Gemini 2.5 Flash and the Spotify Web API, MoodSpin analyzes the emotional intent behind user prompts (e.g., *"Sunday morning coffee rain"*) to calculate exact audio features like valence, energy, and acousticness.

## ✨ Key Features

- **🧠 Intelligent Vibe Translation**: Advanced contextual analysis of user queries to map abstract feelings to precise musical parameters.
- **🎧 Direct Spotify Integration**: Implements Spotify's secure PKCE OAuth flow, allowing one-click export of generated playlists directly to the user's Spotify library.
- **🔒 Dual-Authentication Architecture**: Combines Firebase for secure user profile persistence with Spotify OAuth for seamless session management.
- **✨ Cinematic, Interactive UI**: Built with a glassmorphism design language, featuring a dynamic physics-based vinyl turntable, custom magnetic cursors, and fluid typography animations using GSAP and Split-Type.
- **🛡️ Decoupled Serverless Backend**: Powered by Vercel Serverless Functions to securely proxy AI requests and completely hide sensitive API credentials from the frontend bundle.

## 🛠️ Technology Stack

| Category | Technology |
|---|---|
| **Frontend Framework** | React.js (v19), Vite |
| **Styling & UI** | Tailwind CSS (v4), Custom CSS Modules |
| **Animations** | GSAP (GreenSock), Split-Type |
| **Backend / Edge** | Vercel Serverless Functions (Node.js) |
| **Authentication** | Firebase Auth (Google Provider), Spotify PKCE |
| **AI Integration** | Google Gemini API (2.5 Flash) |
| **Music Data** | Spotify Web API |

## 🚀 Getting Started

Follow these steps to set up the project locally.

### 1. Clone the Repository
```bash
git clone https://github.com/Arrowpac/MoodSpin.git
cd MoodSpin
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env.local` file in the root directory. You will need to provision credentials from the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard), the [Firebase Console](https://console.firebase.google.com/), and [Google AI Studio](https://aistudio.google.com/).

```env
# Spotify OAuth (Frontend)
VITE_SPOTIFY_CLIENT_ID=your_spotify_client_id

# Firebase Configuration (Frontend)
VITE_FIREBASE_API_KEY=your_firebase_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Google Gemini API Key (Backend - Vercel Serverless)
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Run Development Server
To run the app locally with access to the Vercel serverless functions, use the Vercel CLI:
```bash
npm install -g vercel
vercel dev
```
*(Alternatively, you can run `npm run dev` to start the standard Vite server, but the `/api` routes will require a proxy configuration).*

## 🔒 Security Posture

MoodSpin is designed with a strong emphasis on security. The `GEMINI_API_KEY` is strictly confined to the Vercel serverless environment (`api/analyzeVibe.js`). Client-side code exclusively communicates with the proxy endpoint, preventing API key exposure and abuse. User data and session tokens are securely handled via HTTP-only practices and Firebase's robust architecture.

---
<div align="center">
  <p>Built with passion for music and code.</p>
</div>
