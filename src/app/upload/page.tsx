'use client';

import { useState, useRef } from 'react';
import { useSession, signIn } from 'next-auth/react';
import styles from './upload.module.css';

export default function UploadPage() {
  const { data: session, status } = useSession();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(selected);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (!dropped) return;
    setFile(dropped);
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(dropped);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title) return;

    setUploading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('description', description);

    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    setUploading(false);

    if (res.ok) {
      setMessage({ type: 'success', text: 'Asset deployed successfully! ✓' });
      setTitle('');
      setDescription('');
      setFile(null);
      setPreview(null);
    } else {
      setMessage({ type: 'error', text: data.error ?? 'Upload failed.' });
    }
  };

  if (status === 'loading') {
    return (
      <div className={styles.container}>
        <div className={styles.techDecoration}>[ AUTHENTICATING... ]</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className={styles.container}>
        <div className={`tech-panel ${styles.uploadCard}`}>
          <div className={styles.techDecoration}>[ ACCESS DENIED ]</div>
          <h1 className={styles.title}>LOGIN <span className="tech-text-gradient">REQUIRED</span></h1>
          <p className={styles.subtitle}>You must connect your Discord account to deploy assets to the network.</p>
          <button onClick={() => signIn('discord')} className={styles.submitBtn}>
            CONNECT DISCORD
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={`tech-panel ${styles.uploadCard}`}>
        <div className={styles.techDecoration}>[ ASSET DEPLOYMENT ]</div>
        <h1 className={styles.title}>UPLOAD <span className="tech-text-gradient">NEW VISUAL DATA</span></h1>
        <p className={styles.subtitle}>Logged in as <strong>{session.user?.name}</strong>. Deploy your visual asset below.</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div
            className={styles.dropzone}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
          >
            {preview ? (
              <img src={preview} alt="Preview" className={styles.previewImg} />
            ) : (
              <div className={styles.dropzoneContent}>
                <span className={styles.icon}>⟠</span>
                <p>Drag & drop visual assets here</p>
                <span className={styles.or}>// OR //</span>
                <span className={styles.browseHint}>CLICK TO BROWSE FILES</span>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="title">Asset Designation (Title)*</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Hyperion Deck"
              className={styles.input}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="description">Log Data (Description)</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Input log data..."
              className={styles.input}
            />
          </div>

          {message && (
            <div className={`${styles.message} ${styles[message.type]}`}>
              {message.text}
            </div>
          )}

          <button type="submit" className={styles.submitBtn} disabled={uploading || !file}>
            {uploading ? '[ UPLOADING... ]' : 'INITIATE UPLOAD'}
          </button>
        </form>
      </div>
    </div>
  );
}
