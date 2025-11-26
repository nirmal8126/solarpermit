import { supabase } from '@/lib/supabase';
import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Get user's company
    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single();

    if (!profile?.company_id) return Response.json({ error: 'No company found' }, { status: 400 });

    // Get all team members in the company
    const { data: team, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, avatar_url, role')
      .eq('company_id', profile.company_id)
      .order('full_name');

    if (error) throw error;
    return Response.json({ team });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}