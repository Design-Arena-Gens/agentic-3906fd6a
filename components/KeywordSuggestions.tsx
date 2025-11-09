"use client";

export default function KeywordSuggestions({ keywords, onChange }: { keywords: string[]; onChange: (tags: string[]) => void }) {
  function removeAt(i: number) {
    onChange(keywords.filter((_, idx) => idx !== i));
  }
  function add(tag: string) {
    const t = tag.trim();
    if (!t) return;
    if (keywords.includes(t)) return;
    onChange([...keywords, t]);
  }

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {keywords.length === 0 ? (
          <div className="text-muted">No keywords yet. Click Suggest to generate.</div>
        ) : (
          keywords.map((k, i) => (
            <span key={i} className="badge">{k}<button aria-label={`remove ${k}`} onClick={() => removeAt(i)}>?</button></span>
          ))
        )}
      </div>
      <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
        <input id="addTag" placeholder="Add custom tag" style={{ flex: 1, padding: 8, borderRadius: 6, border: '1px solid #e5e7eb' }} onKeyDown={(e) => {
          if (e.key === 'Enter') {
            add((e.target as HTMLInputElement).value);
            (e.target as HTMLInputElement).value = '';
          }
        }} />
        <button onClick={() => {
          const input = document.getElementById('addTag') as HTMLInputElement | null;
          if (input) { add(input.value); input.value = ''; }
        }} style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #e5e7eb', background: '#f9fafb' }}>Add</button>
      </div>
    </div>
  );
}
