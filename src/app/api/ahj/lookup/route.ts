import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectId, address } = body;
    if (!projectId || !address) return NextResponse.json({ error: 'projectId and address are required' }, { status: 400 });

    // Admin client to bypass RLS for writing cache
    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!
    );

    // Attempt to find a cache entry for the project
    const { data: cached } = await admin
      .from('ahj_details')
      .select('*')
      .eq('project_id', projectId)
      .limit(1)
      .single();

    if (cached) {
      return NextResponse.json({ cached: true, result: cached });
    }

    // No cache found — perform lookup (placeholder implementation)
    // TODO: Replace this block with a real AHJ API integration.
    const sampleResult = {
      jurisdiction_name: 'Sample AHJ County',
      jurisdiction_code: 'SAHJ-001',
      permit_requirements: {
        permits_required: ['Building Permit', 'Electrical Permit'],
        inspections: ['Rough-In', 'Final']
      },
      fees: {
        base_fee: 150,
        plan_check_fee: 75,
        other_fees: [{ name: 'Processing', amount: 25 }]
      },
      contact_info: {
        phone: '(555) 555-5555',
        email: 'permits@sampleahj.gov',
        website: 'https://sampleahj.gov/permits'
      },
      processing_times: {
        typical_review_days: 7,
        expedited_days: 2
      },
      special_requirements: 'Roof-mounted panels require structural calcs if over 5kW',
      data_source: 'mock',
      cached_at: new Date().toISOString()
    };

    // Insert into cache table
    const insertPayload = {
      project_id: projectId,
      jurisdiction_name: sampleResult.jurisdiction_name,
      jurisdiction_code: sampleResult.jurisdiction_code,
      permit_requirements: sampleResult.permit_requirements,
      fees: sampleResult.fees,
      contact_info: sampleResult.contact_info,
      processing_times: sampleResult.processing_times,
      special_requirements: sampleResult.special_requirements,
      data_source: sampleResult.data_source,
      cached_at: sampleResult.cached_at
    };

    const { data: inserted, error: insertError } = await admin
      .from('ahj_details')
      .insert(insertPayload)
      .select()
      .single();

    if (insertError) {
      console.error('AHJ cache insert error:', insertError);
      // still return sample result even if cache failed
      return NextResponse.json({ cached: false, result: sampleResult });
    }

    return NextResponse.json({ cached: false, result: inserted });
  } catch (err: any) {
    console.error('AHJ lookup error:', err);
    return NextResponse.json({ error: err.message || 'Lookup failed' }, { status: 500 });
  }
}
