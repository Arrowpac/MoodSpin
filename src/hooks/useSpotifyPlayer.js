import { useState, useEffect, useRef } from 'react';

export function useSpotifyPlayer(tracks, addToast) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isApiReady, setIsApiReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const embedControllerRef = useRef(null);
  const isDraggingRef = useRef(false);
  
  const isSwitchingTrack = useRef(false);
  const switchTimeout = useRef(null);

  // 1. Initialize Spotify Iframe API
  useEffect(() => {
    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      const element = document.getElementById('hidden-spotify-iframe');
      if (!element) return;
      
      const options = {
        uri: tracks && tracks.length > 0 ? `spotify:track:${tracks[0].id}` : '',
        width: 1,
        height: 1,
        theme: '0'
      };
      
      const callback = (EmbedController) => {
        embedControllerRef.current = EmbedController;
        setIsApiReady(true);
        
        EmbedController.addListener('playback_update', e => {
          // Prevent stale events from the old track from causing a double-skip
          if (isSwitchingTrack.current) {
            if ((e.data.position || 0) < 1000) {
              isSwitchingTrack.current = false;
              if (switchTimeout.current) clearTimeout(switchTimeout.current);
            } else {
              return; // Ignore stale update
            }
          }

          if (e.data.isPaused) {
            setIsPlaying(false);
          } else {
            setIsPlaying(true);
          }
          
          if (!isDraggingRef.current) {
            setPosition(e.data.position || 0);
            setDuration(e.data.duration || 0);
          }
        });
      };
      
      IFrameAPI.createController(element, options, callback);
    };

    if (window.SpotifyIframeApi && !isApiReady) {
      window.onSpotifyIframeApiReady(window.SpotifyIframeApi);
    }
    
    return () => {
      if (embedControllerRef.current) {
        embedControllerRef.current.destroy();
      }
    };
  }, [tracks]);

  // 2. Playback Functions
  const playTrack = (index) => {
    if (!embedControllerRef.current || !tracks || !tracks[index]) return;
    
    if (index === currentTrackIndex) {
      togglePlay();
      return;
    }

    const track = tracks[index];
    
    if (track.isResilienceMock) {
      if (addToast) addToast("This is a mock track generated in Resilience Mode. Audio is not available.", 'error');
      else alert("This is a mock track generated in Resilience Mode. Audio is not available.");
      return;
    }
    
    // Set a strict lock to ignore stale iframe events while it loads the new song
    isSwitchingTrack.current = true;
    if (switchTimeout.current) clearTimeout(switchTimeout.current);
    switchTimeout.current = setTimeout(() => {
      isSwitchingTrack.current = false;
    }, 2000);

    setCurrentTrackIndex(index);
    setPosition(0); 
    setDuration(0);
    
    embedControllerRef.current.loadUri(`spotify:track:${track.id}`);
    embedControllerRef.current.play();
  };

  const togglePlay = () => {
    if (!embedControllerRef.current || !tracks) return;
    if (tracks[currentTrackIndex]?.isResilienceMock) return;
    embedControllerRef.current.togglePlay();
  };

  const nextTrack = () => {
    if (tracks && currentTrackIndex < tracks.length - 1) {
      playTrack(currentTrackIndex + 1);
    }
  };

  const prevTrack = () => {
    if (currentTrackIndex > 0) {
      playTrack(currentTrackIndex - 1);
    }
  };

  // 3. Autoplay next track when current ends
  useEffect(() => {
    if (duration > 0 && position >= duration - 500 && !isDraggingRef.current) {
      if (tracks && currentTrackIndex < tracks.length - 1) {
        playTrack(currentTrackIndex + 1);
      } else {
        // End of playlist: pause and reset
        setIsPlaying(false);
        setPosition(0);
        if (embedControllerRef.current) {
          embedControllerRef.current.pause();
          embedControllerRef.current.seek(0);
        }
      }
    }
  }, [position, duration, currentTrackIndex, tracks]);

  // 4. Scrubbing / Seeking Interface
  const seekTo = (timeMs) => {
    if (embedControllerRef.current) {
       embedControllerRef.current.seek(Math.max(0, timeMs / 1000));
       if (timeMs <= 100 && !isPlaying) {
          embedControllerRef.current.play();
       }
    }
  };

  return {
    isApiReady,
    isPlaying,
    setIsPlaying, // allow manual override if needed
    currentTrackIndex,
    position,
    setPosition,
    duration,
    isDragging,
    setIsDragging,
    isDraggingRef,
    playTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo
  };
}
