import { NextRequest } from 'next/server';
import { localChatReply, openAiChat } from '../../../lib/ai';

export async function POST(req: NextRequest) {
  try {
    const { messages, listing, keywords } = await req.json();
    if (!messages || !Array.isArray(messages)) return new Response(JSON.stringify({ error: 'Missing messages' }), { status: 400 });

    const apiKey = process.env.OPENAI_API_KEY;

    const system = { role: 'system', content: 'You are a sales-focused assistant for Facebook Marketplace listings. You respond in concise Hinglish, and when giving lists (keywords, steps), keep them short and actionable.' } as const;
    const reply = await openAiChat([system as any, ...messages], apiKey);

    if (reply) return Response.json({ reply });

    const last = messages[messages.length - 1]?.content ?? '';
    const local = localChatReply(last, listing, keywords ?? []);
    return Response.json({ reply: local });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Bad request' }), { status: 400 });
  }
}
