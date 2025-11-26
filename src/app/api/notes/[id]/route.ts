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
    const { title, content } = body;

    const { data: note, error } = await supabase
      .from('notes')
      .update({ title, content })
      .eq('id', params.id)
      .select()
      .single();

    if (error) throw error;
    return Response.json({ note });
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
      .from('notes')
      .delete()
      .eq('id', params.id);

    if (error) throw error;
    return Response.json({ success: true });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
} 