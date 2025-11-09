import { NextRequest } from 'next/server';
import { openAiSuggestKeywords, suggestKeywords, suggestPrice } from '../../../lib/ai';

export async function POST(req: NextRequest) {
  try {
    const { listing } = await req.json();
    if (!listing) return new Response(JSON.stringify({ error: 'Missing listing' }), { status: 400 });

    const apiKey = process.env.OPENAI_API_KEY;
    const ai = await openAiSuggestKeywords(listing, apiKey);
    const local = suggestKeywords(listing);
    const keywords = ai && ai.length > 0 ? ai : local;
    const price = suggestPrice(listing);

    return Response.json({ keywords, price });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Bad request' }), { status: 400 });
  }
}
