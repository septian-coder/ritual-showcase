import React from 'react';
import styles from './VideoBackground.module.css';

export default function VideoBackground() {
  return (
    <div className={styles.videoContainer}>
      {/* 
        The video plays automatically, loops, is muted (browsers block unmuted autoplay),
        and plays inline. The source points to a local file in the public folder.
      */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className={styles.video}
      >
        <source src="/background.mp4" type="video/mp4" />
        {/* Fallback if the video format is not supported or not found */}
        Your browser does not support the video tag.
      </video>
      
      {/* 
        This overlay provides the white semi-transparent wash
        so that the dark tech text is still perfectly readable!
      */}
      <div className={styles.overlay}></div>
    </div>
  );
}
