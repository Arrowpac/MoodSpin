import React, { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Magnetic from '../components/Magnetic';

export default function PrivacyPolicy() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-bg-base text-white/80 py-24 px-6 md:px-12 max-w-4xl mx-auto z-10 relative">
      <div className="mb-12">
        <Magnetic>
          <Link to="/" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors">
            <ArrowLeft size={20} /> Back to App
          </Link>
        </Magnetic>
      </div>

      <h1 className="text-4xl md:text-5xl font-bold text-white mb-8">Privacy Policy</h1>
      <p className="text-sm text-white/40 mb-12">Last Updated: June 2026</p>

      <div className="space-y-8 font-light leading-relaxed">
        <section>
          <h2 className="text-2xl font-bold text-white mb-4">1. Introduction</h2>
          <p>
            Welcome to AI Playlist Generator. We are committed to protecting your personal information and your right to privacy. 
            This Privacy Policy explains what information we collect when you use our web application and how we use it.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-4">2. Information We Collect</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Authentication Data:</strong> When you log in using Firebase (Google Auth) or Spotify, we receive basic profile information such as your display name, email, and profile picture.</li>
            <li><strong>Spotify Data:</strong> If you connect your Spotify account, we securely handle your Spotify OAuth tokens to act on your behalf. We do not permanently store your Spotify password.</li>
            <li><strong>Usage Data:</strong> We temporarily process the textual vibes you input to generate playlists via Google Gemini AI.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-4">3. How We Use Your Information</h2>
          <p>We use the collected information solely for the following purposes:</p>
          <ul className="list-disc pl-6 space-y-2 mt-2">
            <li>To authenticate you and maintain your session across the app.</li>
            <li>To create customized playlists directly in your Spotify account using the Spotify Web API.</li>
            <li>To save your generated playlists to your Firebase profile if you choose to do so.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-4">4. Sharing Your Information</h2>
          <p>
            We <strong>do not</strong> sell, rent, or trade your personal information to third parties. Your Spotify tokens and data are only transmitted securely between our backend, Firebase, and Spotify's official APIs. 
            Your generated prompts are sent to Google Gemini exclusively for the purpose of track generation.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-4">5. Security</h2>
          <p>
            We implement industry-standard security measures to protect your data. All communication between the app, Firebase, and Spotify uses encrypted HTTPS connections.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-4">6. Your Rights</h2>
          <p>
            You can disconnect your Spotify account from our app at any time by clicking "Disconnect" in the navigation bar. You can also revoke access permanently via your Spotify Account Settings page.
          </p>
        </section>
      </div>
    </div>
  );
}
