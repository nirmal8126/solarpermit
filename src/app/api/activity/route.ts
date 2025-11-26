import { supabase } from '@/lib/supabase';
import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const projectId = req.nextUrl.searchParams.get('projectId');

    let query = supabase
      .from('project_activity')
      .select(`
        *,
        created_by:profiles(full_name, avatar_url)
      `);

    if (projectId) {
      query = query.eq('project_id', projectId);
    }

    const { data: activity, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return Response.json({ activity });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}