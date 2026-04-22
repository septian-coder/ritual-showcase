'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import styles from './page.module.css';

interface Wallpaper {
  id: string;
  title: string;
  image_url: string;
  user_name: string;
}

export default function Home() {
  const [wallpapers, setWallpapers] = useState<Wallpaper[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWallpapers() {
      const { data, error } = await supabase
        .from('wallpapers')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setWallpapers(data);
      }
      setLoading(false);
    }
    fetchWallpapers();
  }, []);

  const handleDownload = async (url: string, title: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${title.replace(/\s+/g, '_')}_wallpaper.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed:', error);
      // Fallback: just open in new tab
      window.open(url, '_blank');
    }
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.techDecoration}>[ SYSTEM ONLINE ]</div>
          <h1 className={styles.title}>FIGHT FOR ALL <br /> THAT IS BEAUTIFUL</h1>
          <p className={styles.subtitle}>
            The official Ritual Showcase. Upload, sync, and deploy your finest visual assets to the decentralized network.
          </p>
          <Link href="/upload" className={styles.ctaButton}>
            <span className={styles.btnBracket}>[</span>
            UPLOAD ASSET
            <span className={styles.btnBracket}>]</span>
          </Link>
        </div>
      </section>

      <section className={styles.gallery}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>// LATEST DEPLOYMENTS</h2>
          <div className={styles.sectionLine}></div>
        </div>

        {loading ? (
          <div className={styles.techDecoration}>SCANNING NETWORK...</div>
        ) : wallpapers.length > 0 ? (
          <div className={styles.grid}>
            {wallpapers.map((wp) => (
              <div key={wp.id} className={styles.card}>
                <div className={styles.imageWrapper}>
                  <Image 
                    src={wp.image_url} 
                    alt={wp.title} 
                    width={1200} // Increase reference width for better quality mapping
                    height={800}
                    unoptimized={true} // IMPORTANT: Tells Next.js to serve the original file without compression
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                    className={styles.image} 
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className={styles.cardOverlay}>
                    <button 
                      className={styles.downloadBtn}
                      onClick={() => handleDownload(wp.image_url, wp.title)}
                    >
                      <span className={styles.downloadIcon}>💾</span>
                      DOWNLOAD ASSET
                    </button>
                  </div>
                </div>
                <div className={styles.cardInfo}>
                  <div className={styles.cardInfoBorder}></div>
                  <h3 className={styles.cardTitle}>{wp.title}</h3>
                  <p className={styles.cardAuthor}>BY // {wp.user_name}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.techDecoration}>NO ASSETS DETECTED IN DATABASE.</div>
        )}
      </section>
    </div>
  );
}
