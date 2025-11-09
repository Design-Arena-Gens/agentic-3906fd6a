import type { Listing } from '../app/page';

const STOP_WORDS = new Set<string>([
  'the','a','an','and','or','but','for','to','in','on','with','of','is','are','be','as','by','at','from','this','that','it','its','your','you','i','we','us','our','me','my','mine','yours','new','used','good','great','best','very','nice','awesome','amazing','sale','sell','selling'
]);

const HINGLISH_STOP = new Set<string>([
  'hai','hain','ka','ke','ki','mein','me','ko','se','par','aur','lekin','kya','ji','bhi','bahut','achha','acha','sahi','naya','purana'
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function suggestKeywords(listing: Listing): string[] {
  const words = tokenize(`${listing.title} ${listing.description}`);
  const freq = new Map<string, number>();
  for (const w of words) {
    if (STOP_WORDS.has(w) || HINGLISH_STOP.has(w)) continue;
    if (w.length < 3) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }

  // Boost category and condition hints
  const boosters = new Map<string, number>();
  const cat = listing.category.toLowerCase();
  if (cat.includes('electr')) boosters.set('electronics', 2);
  if (cat.includes('fashion')) boosters.set('fashion', 2);
  if (cat.includes('vehicle')) boosters.set('vehicle', 2);
  if (cat.includes('sports')) boosters.set('sports', 2);
  if (cat.includes('book')) boosters.set('books', 2);

  const entries = Array.from(freq.entries()).map(([k, v]) => [k, v + (boosters.get(k) || 0)] as const);
  entries.sort((a, b) => b[1] - a[1]);
  const top = entries.slice(0, 12).map(e => e[0]);

  // Normalize and dedupe some common aliases
  const normalized = new Set<string>();
  for (const t of top) {
    normalized.add(t);
    if (t === 'iphone') normalized.add('apple');
    if (t === 'samsung') normalized.add('android');
    if (t === 'laptop') normalized.add('notebook');
    if (t === 'cycle') normalized.add('bicycle');
  }

  // Ensure category/condition presence
  normalized.add(listing.category.toLowerCase());
  normalized.add(listing.condition.toLowerCase());

  return Array.from(normalized).slice(0, 15);
}

export function suggestPrice(listing: Listing): { recommended?: number; rationale: string } {
  const p = listing.price;
  const c = listing.condition.toLowerCase();
  const cat = listing.category.toLowerCase();

  // Heuristic depreciation model
  let base = typeof p === 'number' && p > 0 ? p : undefined;
  if (!base) {
    // Try to infer from title
    if (/iphone\s*(1[0-9]|[8-9])/i.test(listing.title)) base = 30000;
    else if (/samsung|pixel|oneplus/i.test(listing.title)) base = 25000;
    else if (/laptop|macbook|notebook/i.test(listing.title)) base = 45000;
    else if (/cycle|bicycle/i.test(listing.title)) base = 6000;
  }

  if (!base) return { rationale: 'Price not provided; please add an asking price for better guidance.' };

  let multiplier = 0.8;
  if (c.includes('new') || c.includes('open')) multiplier = 0.95;
  else if (c.includes('like')) multiplier = 0.9;
  else if (c.includes('good')) multiplier = 0.8;
  else multiplier = 0.7;

  if (cat.includes('vehicle')) multiplier -= 0.05;
  if (cat.includes('electronics')) multiplier -= 0;
  if (cat.includes('fashion')) multiplier -= 0.1;

  const recommended = Math.max(500, Math.round(base * multiplier));
  const rationale = `Based on condition (${listing.condition}) and category (${listing.category}), a competitive asking price could be around ?${recommended}.`;
  return { recommended, rationale };
}

export async function openAiSuggestKeywords(listing: Listing, apiKey?: string): Promise<string[] | null> {
  if (!apiKey) return null;
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You generate concise, high-converting keyword tags for marketplace listings. Return a JSON array of up to 15 keywords only.' },
          { role: 'user', content: `Title: ${listing.title}\nDescription: ${listing.description}\nCategory: ${listing.category}\nCondition: ${listing.condition}` }
        ],
        temperature: 0.3
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content: string = data.choices?.[0]?.message?.content ?? '';
    const match = content.match(/\[[\s\S]*\]/);
    if (!match) return null;
    const arr = JSON.parse(match[0]);
    if (Array.isArray(arr)) return arr.map((x) => String(x)).slice(0, 15);
    return null;
  } catch {
    return null;
  }
}

export async function openAiChat(messages: { role: 'user' | 'assistant' | 'system'; content: string }[], apiKey?: string): Promise<string | null> {
  if (!apiKey) return null;
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        temperature: 0.4
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? null;
  } catch {
    return null;
  }
}

export function localChatReply(prompt: string, listing: Listing, keywords: string[]): string {
  const lower = prompt.toLowerCase();
  if (/(keyword|tag)/i.test(prompt)) {
    const tags = suggestKeywords(listing);
    return `Suggested tags: ${Array.from(new Set([...keywords, ...tags])).slice(0, 15).join(', ')}`;
  }
  if (/(price|rate|kitna|kya daam)/i.test(lower)) {
    const p = suggestPrice(listing);
    return p.rationale;
  }
  if (/(title|headline)/i.test(lower)) {
    const title = generateTitle(listing);
    return `Suggested title: ${title}`;
  }
  if (/(desc|description|details)/i.test(lower)) {
    const desc = generateDescription(listing);
    return desc;
  }
  return "Main aapki listing ke liye keywords, title, description aur pricing strategy batata hoon. 'Keywords', 'Price', 'Title', ya 'Description' bolein.";
}

export function generateTitle(listing: Listing): string {
  const base = listing.title.trim();
  const parts = [base];
  if (!/\b(\d{2,3}gb|\d+gb)\b/i.test(base) && /\b(iphone|samsung|pixel|oneplus|laptop|macbook|ipad)\b/i.test(base)) {
    parts.push('with Warranty');
  }
  parts.push(listing.condition);
  return parts.filter(Boolean).join(' | ');
}

export function generateDescription(listing: Listing): string {
  const lines: string[] = [];
  lines.push(`Category: ${listing.category}`);
  lines.push(`Condition: ${listing.condition}`);
  if (listing.price) lines.push(`Asking Price: ?${listing.price}`);
  if (listing.location) lines.push(`Location: ${listing.location}`);
  lines.push('Highlights:');
  lines.push('- Carefully used, fully functional');
  lines.push('- Clean, smoke-free, pet-free usage');
  lines.push('- Cash/UPI accepted');
  lines.push('Message for quick deal!');
  return lines.join('\n');
}
