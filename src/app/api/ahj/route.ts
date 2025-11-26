import { supabase } from '@/lib/supabase';
import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const location = req.nextUrl.searchParams.get('location');

    if (!location) {
      return Response.json({ error: 'Missing location parameter' }, { status: 400 });
    }

    // Check cache first
    const { data: cached } = await supabase
      .from('ahj_cache')
      .select('*')
      .eq('location_data->location', location)
      .single();

    if (cached) {
      return Response.json({ ahj: cached.ahj_data, cached: true });
    }

    // TODO: Fetch from actual AHJ API
    // For now, return placeholder data
    const ahjData = {
      location,
      jurisdiction: 'Unknown',
      requirements: [],
      contact: null,
      lastUpdated: new Date().toISOString()
    };

    // Cache the result
    await supabase
      .from('ahj_cache')
      .insert([{
        location_data: { location },
        ahj_data: ahjData
      }]);

    return Response.json({ ahj: ahjData });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
} 