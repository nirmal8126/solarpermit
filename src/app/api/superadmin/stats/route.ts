import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    // Verify user is superadmin
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'superadmin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get platform stats using admin client
    const adminSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!
    );

    const [companies, projects, profiles_data, orders] = await Promise.all([
      adminSupabase.from('companies').select('id', { count: 'exact' }),
      adminSupabase.from('projects').select('id', { count: 'exact' }),
      adminSupabase.from('profiles').select('id', { count: 'exact' }),
      adminSupabase.from('orders').select('amount', { count: 'exact' }),
    ]);

    // Calculate total revenue
    const totalRevenue = orders.data?.reduce((sum: number, order: any) => sum + (order.amount || 0), 0) || 0;

    return NextResponse.json({
      totalCompanies: companies.count || 0,
      totalProjects: projects.count || 0,
      totalUsers: profiles_data.count || 0,
      totalOrders: orders.count || 0,
      totalRevenue: totalRevenue,
    });
  } catch (error: any) {
    console.error('Superadmin stats error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
