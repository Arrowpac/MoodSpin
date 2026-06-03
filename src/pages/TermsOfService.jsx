import React, { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Magnetic from '../components/Magnetic';

export default function TermsOfService() {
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

      <h1 className="text-4xl md:text-5xl font-bold text-white mb-8">Terms of Service</h1>
      <p className="text-sm text-white/40 mb-12">Last Updated: June 2026</p>

      <div className="space-y-8 font-light leading-relaxed">
        <section>
          <h2 className="text-2xl font-bold text-white mb-4">1. Acceptance of Terms</h2>
          <p>
            By accessing and using the AI Playlist Generator, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, please do not use our service.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-4">2. Description of Service</h2>
          <p>
            AI Playlist Generator is a web application that utilizes artificial intelligence to create customized music playlists based on user input. We integrate with the Spotify Web API to allow users to save these playlists directly to their personal Spotify accounts.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-4">3. Spotify Integration</h2>
          <p>
            Our service requires connection to your Spotify account to export playlists. By linking your Spotify account, you grant us permission to act on your behalf to create playlists and add tracks. We are not affiliated with, sponsored, or endorsed by Spotify.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-4">4. User Responsibilities</h2>
          <p>
            You agree not to use the service to generate content that is illegal, harmful, or violates any third-party rights. You are responsible for maintaining the security of your account and the tokens associated with your Spotify connection.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-4">5. Disclaimer of Warranties</h2>
          <p>
            The service is provided "as is" without warranties of any kind, whether express or implied. We do not guarantee that the generated playlists will perfectly match your expectations, or that the service will be uninterrupted or error-free.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-4">6. Changes to Terms</h2>
          <p>
            We reserve the right to modify these terms at any time. We will notify users of any significant changes by posting the new terms on this page. Your continued use of the service after such changes constitutes acceptance of the new Terms of Service.
          </p>
        </section>
      </div>
    </div>
  );
}
