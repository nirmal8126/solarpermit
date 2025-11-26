import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { generatePlanSetPdfBuffer } from '@/lib/pdfGenerator';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const projectId = params.id;
    const body = await request.json();
    const { name, data } = body;
    if (!projectId || !data) return NextResponse.json({ error: 'projectId and data required' }, { status: 400 });

    const payload = {
      project_id: projectId,
      name: name || `Plan Set ${new Date().toISOString()}`,
      data,
      status: 'draft',
    };

    // Insert record using admin client
    const supabaseAdmin = getSupabaseAdmin();
    const { data: inserted, error } = await supabaseAdmin.from('plan_sets').insert(payload).select().single();
    if (error) throw error;

    // Generate PDF and upload to Supabase Storage
    try {
      const pdfBuffer = await generatePlanSetPdfBuffer(inserted.name || 'Plan Set', inserted);
      const bucket = 'plan_sets';
      const filePath = `projects/${projectId}/plan_${inserted.id}.pdf`;

      // Upload (ensure bucket exists and is configured)
      const upload = await supabaseAdmin.storage.from(bucket).upload(filePath, pdfBuffer, {
        contentType: 'application/pdf',
        upsert: true,
      });
      if (upload.error) {
        console.warn('PDF upload warning:', upload.error.message);
      } else {
        // Try public URL first, then fall back to signed URL
        const { data: urlData } = supabaseAdmin.storage.from(bucket).getPublicUrl(filePath);
        let pdfUrl = urlData?.publicUrl || null;
        if (!pdfUrl) {
          try {
            const expiresIn = 60 * 60 * 24 * 7; // 7 days
            const { data: signedData, error: signedErr } = await supabaseAdmin.storage.from(bucket).createSignedUrl(filePath, expiresIn);
            if (!signedErr && signedData) pdfUrl = (signedData as any).signedUrl || null;
          } catch (e) {
            console.warn('Failed to create signed URL for PDF:', e);
          }
        }

        // Update plan_sets with pdf_url and status
        await supabaseAdmin.from('plan_sets').update({ pdf_url: pdfUrl, status: 'ready' }).eq('id', inserted.id);
        // attach pdf_url to inserted for response convenience
        (inserted as any).pdf_url = pdfUrl;
        (inserted as any).status = 'ready';
      }
    } catch (e) {
      console.error('PDF generation/upload failed:', e);
    }

    return NextResponse.json({ success: true, plan: inserted });
  } catch (err: any) {
    console.error('Plan set save error:', err);
    return NextResponse.json({ error: err.message || 'Save failed' }, { status: 500 });
  }
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const projectId = params.id;
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: plans, error } = await supabase.from('plan_sets').select('*').eq('project_id', projectId).order('created_at', { ascending: false });
    if (error) throw error;

    return NextResponse.json({ plans });
  } catch (err: any) {
    console.error('Plan set list error:', err);
    return NextResponse.json({ error: err.message || 'Fetch failed' }, { status: 500 });
  }
}
