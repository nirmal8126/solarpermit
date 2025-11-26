import { supabase } from '@/lib/supabase';
import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Check if user is admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get admin stats
    const { data: companies } = await supabase
      .from('companies')
      .select('*, profiles(*)')
      .order('created_at', { ascending: false });

    return Response.json({ admin: true, companies });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}