import { supabase } from '@/lib/supabase';
import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const projectId = req.nextUrl.searchParams.get('projectId');

    let query = supabase
      .from('notes')
      .select('*');

    if (projectId) {
      query = query.eq('project_id', projectId);
    }

    const { data: notes, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return Response.json({ notes });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { projectId, title, content } = body;

    const { data: note, error } = await supabase
      .from('notes')
      .insert([{
        project_id: projectId,
        title,
        content,
        created_by: user.id
      }])
      .select()
      .single();

    if (error) throw error;
    return Response.json({ note }, { status: 201 });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}