import { useCallback, useEffect, useRef, useState } from 'react';

// Audio context singleton
let audioContext: AudioContext | null = null;

const getAudioContext = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
};

type SoundType = 'eat' | 'shoot' | 'explosion' | 'gameOver' | 'levelUp' | 'hit' | 'move';

const soundConfigs: Record<SoundType, { frequency: number; duration: number; type: OscillatorType; decay?: boolean }> = {
  eat: { frequency: 440, duration: 0.1, type: 'sine' },
  shoot: { frequency: 200, duration: 0.1, type: 'square', decay: true },
  explosion: { frequency: 100, duration: 0.3, type: 'sawtooth', decay: true },
  gameOver: { frequency: 150, duration: 0.5, type: 'sawtooth', decay: true },
  levelUp: { frequency: 600, duration: 0.3, type: 'sine' },
  hit: { frequency: 300, duration: 0.15, type: 'square', decay: true },
  move: { frequency: 100, duration: 0.05, type: 'triangle' },
};

export const useGameAudio = () => {
  const [isMuted, setIsMuted] = useState(() => {
    const saved = localStorage.getItem('arcadeMuted');
    return saved === 'true';
  });

  useEffect(() => {
    localStorage.setItem('arcadeMuted', String(isMuted));
  }, [isMuted]);

  const playSound = useCallback((sound: SoundType) => {
    if (isMuted) return;

    try {
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const config = soundConfigs[sound];
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.type = config.type;
      oscillator.frequency.setValueAtTime(config.frequency, ctx.currentTime);

      if (sound === 'levelUp') {
        oscillator.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + config.duration);
      } else if (sound === 'gameOver') {
        oscillator.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + config.duration);
      }

      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      if (config.decay) {
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + config.duration);
      }

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + config.duration);
    } catch (e) {
      console.warn('Audio playback failed:', e);
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
  }, []);

  return { isMuted, toggleMute, playSound };
};

export default useGameAudio;
