import { NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { message, conversationId } = await req.json();

    if (!message) {
      return Response.json({ error: 'Missing message' }, { status: 400 });
    }

    // TODO: Integrate with OpenAI, Claude, or other LLM
    // For now, return a placeholder response
    const reply = `I received your message: "${message}". AI integration coming soon.`;

    return Response.json({ reply, conversationId });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
} 