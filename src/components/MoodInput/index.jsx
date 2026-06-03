import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import SplitType from 'split-type';
import { ArrowRight, Sparkles, Zap, Smile, Clock, Music, Info } from 'lucide-react';
import Magnetic from '../Magnetic';
import { useMoodForm } from '../../hooks/useMoodForm';
import { useToast } from '../../contexts/ToastContext';

const PRESETS = [
  { id: 1, text: "Late night drive" },
  { id: 2, text: "Sunday morning coffee" },
  { id: 3, text: "Euphoric festival" },
  { id: 4, text: "Rainy cabin focus" }
];

export default function MoodInput({ onGenerate, isProcessing, statusMessage }) {
  const { formData, updateField } = useMoodForm();
  const { addToast } = useToast();
  const [isFocused, setIsFocused] = useState(false);
  
  const titleRef = useRef(null);
  const elementsRef = useRef([]);

  useEffect(() => {
    // Split text for dynamic reveal animation
    const splitTitle = new SplitType(titleRef.current, { types: 'words, chars' });
    
    const tl = gsap.timeline();

    // Reset initial states
    gsap.set(splitTitle.chars, { y: 60, opacity: 0 });
    gsap.set(elementsRef.current, { y: 30, opacity: 0 });

    // Animate title chars
    tl.to(splitTitle.chars, {
      y: 0,
      opacity: 1,
      stagger: 0.015,
      duration: 1,
      ease: "power4.out"
    })
    // Animate the rest of the elements staggering up
    .to(elementsRef.current, {
      opacity: 1,
      y: 0,
      stagger: 0.1,
      duration: 0.8,
      ease: "power3.out"
    }, "-=0.6");

    return () => {
      splitTitle.revert();
      tl.kill();
    };
  }, []);

  const handlePresetClick = (text) => {
    updateField('description', text);
  };

  const handleGenerateClick = () => {
    if (isProcessing) return;
    if (!formData.description.trim()) {
      addToast("Please describe a mood or vibe before generating!", "error");
      return;
    }
    if (onGenerate) {
      onGenerate(formData);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerateClick();
    }
  };

  const getSummaryText = () => {
    const energyStr = formData.energy < 33 ? 'Calm' : formData.energy > 66 ? 'Hype' : 'Moderate';
    const moodStr = formData.mood < 33 ? 'Melancholic' : formData.mood > 66 ? 'Euphoric' : 'Balanced';
    const eraStr = formData.era < 33 ? 'Classic' : formData.era > 66 ? 'Modern' : 'Mixed Era';
    return `${energyStr} • ${moodStr} • ${eraStr}`;
  };

  const sliders = [
    { label: 'Energy', key: 'energy', minLabel: 'Calm', maxLabel: 'High', icon: Zap },
    { label: 'Mood', key: 'mood', minLabel: 'Melancholy', maxLabel: 'Uplifting', icon: Smile },
    { label: 'Era', key: 'era', minLabel: 'Classic', maxLabel: 'Modern', icon: Clock },
    { label: 'Track Count', key: 'tracks', minLabel: '10', maxLabel: '50', icon: Music, min: 10, max: 50 }
  ];

  const addToElements = (el) => {
    if (el && !elementsRef.current.includes(el)) {
      elementsRef.current.push(el);
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-start mt-8 md:mt-16">
      
      {/* Animated Hero Section */}
      <div className="text-center w-full max-w-4xl mb-10">
        <h1 
          ref={titleRef}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-sans text-white mb-6 drop-shadow-2xl font-medium tracking-tight overflow-hidden pb-2"
        >
          Soundtracks for <br/>
          <span className="font-serif italic text-spotify-green tracking-normal pr-4">Every Moment</span>
        </h1>
        <p ref={addToElements} className="text-lg md:text-xl text-white/60 font-light tracking-wide">
          Describe a moment. We'll find the soundtrack.
        </p>
      </div>

      {/* Input Section */}
      <div ref={addToElements} className="w-full max-w-2xl flex flex-col items-center mb-8">
        <label className="text-white/80 font-medium mb-3 tracking-wide">
          What's your vibe today?
        </label>
        
        <div className="w-full relative group">
          <input
            type="text"
            value={formData.description}
            onChange={(e) => updateField('description', e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Sunday morning coffee..."
            className="w-full bg-[#1A1F24]/80 backdrop-blur-md border border-white/10 hover:border-white/20 focus:border-spotify-green rounded-xl py-4 pl-6 pr-14 text-white text-lg placeholder:text-white/30 transition-all focus:outline-none focus:ring-1 focus:ring-spotify-green/50 shadow-inner"
            spellCheck="false"
          />
          <Sparkles className="absolute right-5 top-1/2 -translate-y-1/2 text-spotify-green/70" size={20} />
        </div>
        
        <div className="mt-3 text-white/40 text-[11px] font-medium tracking-widest uppercase">
          Press Enter to refine ↵
        </div>
      </div>

      {/* Subtle Presets */}
      <div ref={addToElements} className="flex flex-wrap justify-center gap-2 max-w-2xl mb-8">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => handlePresetClick(preset.text)}
            className="text-[10px] tracking-wider uppercase font-bold text-white/40 bg-white/5 hover:bg-white/10 hover:text-white px-3 py-1.5 rounded-md transition-colors border border-white/5"
          >
            {preset.text}
          </button>
        ))}
      </div>

      {/* Sliders Card */}
      <div ref={addToElements} className="w-full max-w-2xl bg-[#1A1F24]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 md:p-8 mb-10 shadow-2xl">
        <div className="space-y-8">
          {sliders.map(slider => {
            const Icon = slider.icon;
            const min = slider.min || 0;
            const max = slider.max || 100;
            const val = formData[slider.key];
            const percent = ((val - min) / (max - min)) * 100;

            return (
              <div key={slider.key} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 w-full">
                {/* Mobile top row: Icon, Label, Value */}
                <div className="flex justify-between items-center w-full sm:w-32 shrink-0">
                  <div className="flex items-center gap-3">
                    <Icon size={16} className="text-spotify-green" />
                    <span className="text-white/90 text-xs font-bold tracking-widest uppercase">{slider.label}</span>
                  </div>
                  <span className="sm:hidden text-spotify-green font-bold text-sm">{val}</span>
                </div>

                {/* Slider row */}
                <div className="flex-1 flex items-center gap-3 sm:gap-4 w-full">
                  <span className="text-white/40 text-[10px] uppercase font-medium w-12 sm:w-20 text-right shrink-0">{slider.minLabel}</span>
                  
                  <div className="relative flex-1 h-[2px] bg-white/10 rounded-full flex items-center group">
                    <input
                      type="range"
                      min={min}
                      max={max}
                      value={val}
                      onChange={(e) => updateField(slider.key, parseInt(e.target.value))}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    {/* Fill track */}
                    <div 
                      className="absolute left-0 h-full bg-spotify-green rounded-full pointer-events-none" 
                      style={{ width: `${percent}%` }}
                    />
                    {/* Thumb */}
                    <div 
                      className="absolute w-3 h-3 bg-white rounded-full shadow-lg pointer-events-none transition-transform group-hover:scale-125"
                      style={{ left: `calc(${percent}% - 6px)` }}
                    />
                  </div>
                  
                  <span className="text-white/40 text-[10px] uppercase font-medium w-12 sm:w-16 text-left shrink-0">{slider.maxLabel}</span>
                </div>

                {/* Desktop Value */}
                <div className="hidden sm:block w-8 shrink-0 text-right">
                  <span className="text-spotify-green font-bold text-sm">{val}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Generate Button */}
      <div ref={addToElements} className="flex flex-col items-center">
        <Magnetic>
          <button
            onClick={handleGenerateClick}
            disabled={isProcessing}
            className={`flex items-center justify-center gap-3 bg-spotify-green text-black px-12 py-4 rounded-full font-bold tracking-widest text-sm transition-transform ${isProcessing ? 'opacity-80 cursor-wait' : 'hover:scale-105 shadow-[0_0_40px_rgba(30,215,96,0.2)] hover:shadow-[0_0_60px_rgba(30,215,96,0.4)]'}`}
          >
            {isProcessing ? (
              <span className="animate-pulse">{statusMessage || 'GENERATING...'}</span>
            ) : (
              <>
                GENERATE PLAYLIST
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </Magnetic>
        
        <div className="mt-4 flex items-center gap-1.5 text-white/50 text-xs tracking-wider uppercase font-semibold">
          {getSummaryText()} <Info size={14} className="ml-1 opacity-60 hover:text-white transition-colors cursor-help" />
        </div>
      </div>

    </div>
  );
}
