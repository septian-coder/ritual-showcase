'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useSession, signIn } from 'next-auth/react';
import { supabase } from '@/lib/supabase';
import styles from './profile.module.css';

interface Wallpaper {
  id: string;
  title: string;
  image_url: string;
  created_at: string;
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const [wallpapers, setWallpapers] = useState<Wallpaper[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user) {
      const userId = (session.user as { id?: string }).id;
      fetchUserWallpapers(userId!);
    }
  }, [session]);

  async function fetchUserWallpapers(userId: string) {
    const { data, error } = await supabase
      .from('wallpapers')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setWallpapers(data);
    }
    setLoading(false);
  }

  const handleDelete = async (id: string, fileName: string) => {
    if (!confirm('Are you sure you want to delete this asset?')) return;

    // 1. Delete from storage
    const { error: storageError } = await supabase.storage
      .from('wallpapers')
      .remove([fileName]);

    if (storageError) {
      alert('Error deleting file from storage');
      return;
    }

    // 2. Delete from database
    const { error: dbError } = await supabase
      .from('wallpapers')
      .delete()
      .eq('id', id);

    if (!dbError) {
      setWallpapers(wallpapers.filter(wp => wp.id !== id));
    } else {
      alert('Error deleting data from database');
    }
  };

  if (status === 'loading') return <div className={styles.container}><div className={styles.techDecoration}>[ SYNCING PROFILE... ]</div></div>;

  if (!session) {
    return (
      <div className={styles.container}>
        <div className={`tech-panel ${styles.profileHeader}`}>
          <div className={styles.techDecoration}>[ ACCESS DENIED ]</div>
          <h1 className={styles.username}>LOGIN REQUIRED</h1>
          <button onClick={() => signIn('discord')} className={styles.logoutBtn} style={{ marginTop: '1rem' }}>
            CONNECT DISCORD
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={`tech-panel ${styles.profileHeader}`}>
        <div className={styles.avatarWrapper}>
          {session.user?.image && (
            <Image 
              src={session.user.image} 
              alt="User Avatar" 
              width={120} 
              height={120} 
              className={styles.avatar} 
            />
          )}
        </div>
        <div className={styles.userInfo}>
          <div className={styles.techDecoration}>[ CAPTAIN PROFILE ]</div>
          <h1 className={styles.username}>{session.user?.name}</h1>
          <p className={styles.role}>S-Rank Valkyrie Commander</p>
          <div className={styles.stats}>
            <span><strong>{wallpapers.length}</strong> ASSETS DEPLOYED</span>
            <span><strong>{session.user?.email}</strong> NETWORK ID</span>
          </div>
        </div>
      </div>

      <div className={styles.gallery}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>// YOUR DEPLOYMENTS</h2>
          <div className={styles.sectionLine}></div>
        </div>

        {loading ? (
          <div className={styles.techDecoration}>RETRIEVING DATA...</div>
        ) : wallpapers.length > 0 ? (
          <div className={styles.grid}>
            {wallpapers.map((wp) => (
              <div key={wp.id} className={`tech-panel ${styles.card}`}>
                <div className={styles.imageWrapper}>
                  <Image 
                    src={wp.image_url} 
                    alt={wp.title} 
                    width={1200}
                    height={800}
                    unoptimized={true}
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                    className={styles.image} 
                    sizes="33vw" 
                  />
                  <button 
                    className={styles.deleteBtn}
                    onClick={() => handleDelete(wp.id, (wp as any).file_name)}
                  >
                    DELETE
                  </button>
                </div>
                <div className={styles.cardInfo}>
                  <h3 className={styles.cardTitle}>{wp.title}</h3>
                  <p className={styles.views}>DEPLOYED: {new Date(wp.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.techDecoration}>NO PERSONAL ASSETS FOUND IN NETWORK.</div>
        )}
      </div>
    </div>
  );
}
