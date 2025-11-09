"use client";

import { useMemo, useState } from 'react';
import KeywordSuggestions from '../components/KeywordSuggestions';
import ChatPanel from '../components/ChatPanel';

export type Listing = {
  title: string;
  description: string;
  category: string;
  condition: string;
  price?: number;
  location?: string;
};

export default function HomePage() {
  const [listing, setListing] = useState<Listing>({
    title: '',
    description: '',
    category: 'Electronics',
    condition: 'Used - Good',
    price: undefined,
    location: ''
  });
  const [keywords, setKeywords] = useState<string[]>([]);

  const canSuggest = useMemo(() => listing.title.trim().length > 0 || listing.description.trim().length > 0, [listing]);

  async function fetchSuggestions() {
    const res = await fetch('/api/suggest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listing })
    });
    if (!res.ok) {
      alert('Failed to get suggestions');
      return;
    }
    const data = await res.json();
    setKeywords(data.keywords || []);
  }

  return (
    <main className="container">
      <section className="card">
        <h2 style={{ marginTop: 0 }}>Listing Details</h2>
        <div style={{ display: 'grid', gap: 8 }}>
          <label>
            <div>Title</div>
            <input
              value={listing.title}
              onChange={(e) => setListing({ ...listing, title: e.target.value })}
              placeholder="e.g. iPhone 12 128GB Blue"
              style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e5e7eb' }}
            />
          </label>
          <label>
            <div>Description</div>
            <textarea
              value={listing.description}
              onChange={(e) => setListing({ ...listing, description: e.target.value })}
              placeholder="Details, condition, accessories, purchase date, warranty, etc."
              rows={6}
              style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e5e7eb' }}
            />
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            <label>
              <div>Category</div>
              <select
                value={listing.category}
                onChange={(e) => setListing({ ...listing, category: e.target.value })}
                style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e5e7eb' }}
              >
                <option>Electronics</option>
                <option>Home & Furniture</option>
                <option>Fashion</option>
                <option>Vehicles</option>
                <option>Sports & Fitness</option>
                <option>Books</option>
                <option>Pets</option>
                <option>Other</option>
              </select>
            </label>
            <label>
              <div>Condition</div>
              <select
                value={listing.condition}
                onChange={(e) => setListing({ ...listing, condition: e.target.value })}
                style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e5e7eb' }}
              >
                <option>New</option>
                <option>Open Box</option>
                <option>Used - Like New</option>
                <option>Used - Good</option>
                <option>Used - Fair</option>
              </select>
            </label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            <label>
              <div>Price (optional)</div>
              <input
                type="number"
                value={listing.price ?? ''}
                onChange={(e) => setListing({ ...listing, price: e.target.value ? Number(e.target.value) : undefined })}
                placeholder="e.g. 25000"
                style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e5e7eb' }}
              />
            </label>
            <label>
              <div>Location (optional)</div>
              <input
                value={listing.location ?? ''}
                onChange={(e) => setListing({ ...listing, location: e.target.value })}
                placeholder="City, Area"
                style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e5e7eb' }}
              />
            </label>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={fetchSuggestions} disabled={!canSuggest} style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #e5e7eb', background: '#111827', color: 'white' }}>Suggest Keywords</button>
            <span className="text-muted">Suggestions are generated locally. If OPENAI_API_KEY is set, quality improves.</span>
          </div>
        </div>
        <KeywordSuggestions keywords={keywords} onChange={setKeywords} />
      </section>

      <aside className="card">
        <h2 style={{ marginTop: 0 }}>Chat Assistant</h2>
        <ChatPanel listing={listing} keywords={keywords} />
      </aside>
    </main>
  );
}
