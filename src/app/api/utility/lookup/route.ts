import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectId, address } = body;
    if (!projectId || !address) return NextResponse.json({ error: 'projectId and address are required' }, { status: 400 });

    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!
    );

    // Check cache for existing utility details
    const { data: cached } = await admin
      .from('utility_details')
      .select('*')
      .eq('project_id', projectId)
      .limit(1)
      .single();

    if (cached) return NextResponse.json({ cached: true, result: cached });

    // Placeholder/mock lookup — replace with real utility lookup integration
    const sample = {
      utility_name: 'Sample Electric Utility',
      utility_code: 'SEU-01',
      interconnection_requirements: {
        forms: ['Interconnection Agreement', 'Single Line Diagram'],
        insurance_required: true
      },
      rate_schedules: {
        residential: { fixed_charge: 10, energy_charge: 0.12 },
        commercial: { fixed_charge: 25, energy_charge: 0.10 }
      },
      net_metering_policy: {
        allowed: true,
        export_credit: 'kWh credit at retail rate'
      },
      application_process: 'Submit interconnection application online and wait for approval',
      typical_timeline: '2-4 weeks',
      contact_info: { phone: '(555) 666-7777', email: 'connect@sampleutil.com', website: 'https://sampleutil.com' },
      data_source: 'mock',
      cached_at: new Date().toISOString()
    };

    const insertPayload = {
      project_id: projectId,
      utility_name: sample.utility_name,
      utility_code: sample.utility_code,
      interconnection_requirements: sample.interconnection_requirements,
      rate_schedules: sample.rate_schedules,
      net_metering_policy: sample.net_metering_policy,
      application_process: sample.application_process,
      typical_timeline: sample.typical_timeline,
      contact_info: sample.contact_info,
      data_source: sample.data_source,
      cached_at: sample.cached_at
    };

    const { data: inserted, error: insertError } = await admin
      .from('utility_details')
      .insert(insertPayload)
      .select()
      .single();

    if (insertError) {
      console.error('Utility cache insert error:', insertError);
      return NextResponse.json({ cached: false, result: sample });
    }

    return NextResponse.json({ cached: false, result: inserted });
  } catch (err: any) {
    console.error('Utility lookup error:', err);
    return NextResponse.json({ error: err.message || 'Lookup failed' }, { status: 500 });
  }
}
