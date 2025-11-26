import { supabase } from '@/lib/supabase';
import { NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { projectId, documentIds } = await req.json();

    if (!projectId) {
      return Response.json({ error: 'Missing projectId' }, { status: 400 });
    }

    // TODO: Fetch documents and generate AI summary
    // For now, return a placeholder
    const summary = 'AI-generated project summary coming soon.';

    return Response.json({ summary, projectId });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
} 