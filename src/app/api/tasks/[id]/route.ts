import { supabase } from '@/lib/supabase';
import { NextRequest } from 'next/server';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { title, description, status, assignedTo, dueDate } = body;

    const { data: task, error } = await supabase
      .from('project_tasks')
      .update({ title, description, status, assigned_to: assignedTo, due_date: dueDate })
      .eq('id', params.id)
      .select()
      .single();

    if (error) throw error;
    return Response.json({ task });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { error } = await supabase
      .from('project_tasks')
      .delete()
      .eq('id', params.id);

    if (error) throw error;
    return Response.json({ success: true });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
} 