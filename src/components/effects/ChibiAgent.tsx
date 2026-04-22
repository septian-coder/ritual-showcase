'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import styles from './ChibiAgent.module.css';

type Message = { role: 'agent' | 'user'; text: string };

export default function ChibiAgent() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'agent', text: "Greetings, Commander. I am the Ritual Showcase AI Overseer. Ask me anything about Ritual or this showcase. I am fully operational." }
  ]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    const updatedMessages: Message[] = [...messages, { role: 'user', text: userMessage }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      // Ambil judul wallpaper dari elemen di halaman (opsional, tapi keren)
      const currentWallpapers = Array.from(document.querySelectorAll('h3')).map(h3 => h3.innerText);

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: messages.slice(1),
          galleryContext: currentWallpapers.join(', ')
        }),
      });

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'agent', text: data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'agent', text: 'ERROR: Neural link disrupted. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.agentWrapper}>
      {/* Chat Window */}
      {isOpen && (
        <div className={`tech-panel ${styles.chatWindow}`}>
          <div className={styles.chatHeader}>
            <span className={styles.statusDot}></span>
            RITUAL // AI_OVERSEER_V2
            <button className={styles.closeBtn} onClick={() => setIsOpen(false)}>×</button>
          </div>

          <div className={styles.messageArea}>
            {messages.map((m, i) => (
              <div key={i} className={`${styles.message} ${styles[m.role]}`}>
                {m.text}
              </div>
            ))}
            {loading && (
              <div className={`${styles.message} ${styles.agent} ${styles.typing}`}>
                <span></span><span></span><span></span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSend} className={styles.inputArea}>
            <input
              type="text"
              placeholder="Query the network..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className={styles.input}
              disabled={loading}
            />
            <button type="submit" className={styles.sendBtn} disabled={loading}>
              {loading ? '...' : 'SYNC'}
            </button>
          </form>
        </div>
      )}

      {/* Chibi GIF */}
      <div
        className={`${styles.chibiContainer} ${isOpen ? styles.active : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {!isOpen && <div className={styles.ping}>!</div>}
        <Image
          src="/chibi.gif"
          alt="AI Agent"
          width={180}
          height={180}
          className={styles.chibi}
          unoptimized
        />
        <div className={styles.nameTag}>AI_OVERSEER</div>
      </div>
    </div>
  );
}
