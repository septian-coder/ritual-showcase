'use client';

import { useState, useRef, useEffect } from 'react';
import styles from './BGMPlayer.module.css';

export default function BGMPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.3);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch((e) => {
        console.log("Autoplay prevented:", e);
      });
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className={`glass-panel ${styles.player}`}>
      <audio 
        ref={audioRef} 
        src="/bgm.mp3" 
        loop 
      />
      <button onClick={togglePlay} className={styles.btn} title="Toggle BGM">
        {isPlaying ? '🔊' : '🔇'}
      </button>
      
      {isPlaying && (
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.05" 
          value={volume} 
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className={styles.volumeSlider}
          title="Volume"
        />
      )}
    </div>
  );
}
