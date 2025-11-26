import { supabase } from '@/lib/supabase';
import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const projectId = req.nextUrl.searchParams.get('projectId');

    let query = supabase
      .from('project_documents')
      .select('*');

    if (projectId) {
      query = query.eq('project_id', projectId);
    }

    const { data: documents, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return Response.json({ documents });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}