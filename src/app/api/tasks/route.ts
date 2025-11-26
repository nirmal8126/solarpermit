import { supabase } from '@/lib/supabase';
import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const projectId = req.nextUrl.searchParams.get('projectId');

    let query = supabase
      .from('project_tasks')
      .select('*');

    if (projectId) {
      query = query.eq('project_id', projectId);
    }

    const { data: tasks, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return Response.json({ tasks });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { projectId, title, description, status, assignedTo, dueDate } = body;

    const { data: task, error } = await supabase
      .from('project_tasks')
      .insert([{
        project_id: projectId,
        title,
        description,
        status: status || 'todo',
        assigned_to: assignedTo,
        due_date: dueDate
      }])
      .select()
      .single();

    if (error) throw error;
    return Response.json({ task }, { status: 201 });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}