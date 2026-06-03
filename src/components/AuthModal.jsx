import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { X, Mail, Lock, User, Loader2 } from 'lucide-react';
import Magnetic from './Magnetic';

export default function AuthModal() {
  const { showAuthModal, setShowAuthModal, loginWithEmail, registerWithEmail, loginWithGoogle } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!showAuthModal) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (isLogin) {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(email, password, firstName);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError('');
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" onClick={() => setShowAuthModal(false)}></div>
      
      <div className="relative bg-[#111] border border-white/10 p-8 md:p-10 rounded-[2.5rem] w-full max-w-md shadow-2xl scale-in-center overflow-hidden">
        
        {/* Decorative Background Elements */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-spotify-green/10 to-transparent pointer-events-none"></div>
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-spotify-green/20 rounded-full blur-[60px] pointer-events-none"></div>

        <button 
          onClick={() => setShowAuthModal(false)}
          className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors z-10"
          aria-label="Close Auth Modal"
        >
          <X size={20} />
        </button>
        
        <h2 className="text-4xl font-bold text-white mb-2 tracking-tight relative z-10">
          {isLogin ? 'Login' : 'Register'}
        </h2>
        <p className="text-white/60 mb-8 font-light relative z-10">
          Keep your playlist <span className="text-spotify-green font-medium">always synced</span>
        </p>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium relative z-10">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          {!isLogin && (
            <div>
              <label className="block text-xs uppercase tracking-widest text-white/40 mb-2 font-semibold">First Name</label>
              <div className="relative">
                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input 
                  required 
                  type="text" 
                  placeholder="e.g. John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-spotify-green/50 transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-widest text-white/40 mb-2 font-semibold">Email</label>
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
              <input 
                required 
                type="email" 
                placeholder="e.g. name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-spotify-green/50 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-white/40 mb-2 font-semibold">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
              <input 
                required 
                type="password" 
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-spotify-green/50 transition-colors"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#6366f1] hover:bg-[#4f46e5] text-white font-bold py-4 rounded-2xl transition-colors shadow-lg flex items-center justify-center gap-2 mt-4"
          >
            {isLoading && <Loader2 size={18} className="animate-spin" />}
            {isLogin ? 'Login' : 'Register'}
          </button>
        </form>

        <div className="mt-4 mb-6 relative z-10">
          <button 
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-4 rounded-2xl transition-colors flex items-center justify-center gap-3 border border-white/5"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
            {isLogin ? 'Login' : 'Register'} with Google
          </button>
        </div>

        <p className="text-center text-white/40 text-sm mt-8 relative z-10">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            type="button"
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="text-[#818cf8] hover:text-white transition-colors"
          >
            {isLogin ? 'Register now' : 'Login now'}
          </button>
        </p>

        <div className="mt-8 pt-6 border-t border-white/5 text-center relative z-10">
          <p className="text-[10px] text-white/30 uppercase tracking-widest leading-relaxed">
            By connecting Spotify, you agree to our <br/>
            <a href="/privacy-policy" onClick={() => setShowAuthModal(false)} className="text-white/50 hover:text-white underline decoration-white/20 underline-offset-4 mx-1 transition-colors">Privacy Policy</a>
            and
            <a href="/terms-of-service" onClick={() => setShowAuthModal(false)} className="text-white/50 hover:text-white underline decoration-white/20 underline-offset-4 mx-1 transition-colors">Terms of Service</a>
          </p>
        </div>

      </div>
    </div>
  );
}
