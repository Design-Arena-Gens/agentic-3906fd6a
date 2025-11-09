"use client";

import { useEffect, useRef, useState } from 'react';
import type { Listing } from '../app/page';

type Message = { role: 'user' | 'assistant'; content: string };

export default function ChatPanel({ listing, keywords }: { listing: Listing; keywords: string[] }) {
  const [messages, setMessages] = useState<Message[]>([{
    role: 'assistant',
    content: 'Namaste! Main aapki listing optimize karne, sahi keywords dene aur sales strategies batane mein madad karunga. Aap kya jaanna chahte ho?'
  }]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function send() {
    const text = input.trim();
    if (!text) return;
    setInput('');
    const next: Message[] = [...messages, { role: 'user' as const, content: text }];
    setMessages(next);
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: next.slice(-12), listing, keywords })
    });
    if (!res.ok) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Maaf kijiye, kuch error aaya. Thodi der baad try karein.' }]);
      return;
    }
    const data = await res.json();
    setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ flex: 1, overflow: 'auto', border: '1px solid #e5e7eb', borderRadius: 8, padding: 8 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ textAlign: m.role === 'user' ? 'right' : 'left', margin: '8px 0' }}>
            <div style={{ display: 'inline-block', background: m.role === 'user' ? '#111827' : '#f3f4f6', color: m.role === 'user' ? 'white' : 'black', padding: '8px 10px', borderRadius: 8, maxWidth: '90%' }}>
              {m.content}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') send(); }} placeholder="Type your question..." style={{ flex: 1, padding: 8, borderRadius: 6, border: '1px solid #e5e7eb' }} />
        <button onClick={send} style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #e5e7eb', background: '#111827', color: 'white' }}>Send</button>
      </div>
    </div>
  );
}
