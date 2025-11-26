import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

// Optional email sending via nodemailer. Provide SMTP env vars to enable.
async function trySendConfirmation(email: string, company?: string) {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : undefined;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.FROM_EMAIL || 'no-reply@solarpermit.example';
  if (!host || !port || !user || !pass) return;

  // lazy require to avoid adding nodemailer unless configured
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const nodemailer = require('nodemailer');
  const transporter = nodemailer.createTransport({ host, port, auth: { user, pass }, secure: port === 465 });
  const msg = {
    from,
    to: email,
    subject: 'Thanks for contacting SolarPermit',
    text: `Thanks for your interest${company ? ' from ' + company : ''}. Our team will contact you soon.`,
  };
  try {
    await transporter.sendMail(msg);
  } catch (e) {
    console.warn('Failed to send confirmation email', e);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, company, team_size, message } = body;
    if (!email) return NextResponse.json({ error: 'email required' }, { status: 400 });

    const supabaseAdmin = getSupabaseAdmin();
    const payload = { email, company: company || null, team_size: team_size || null, message: message || null };
    const { data, error } = await supabaseAdmin.from('enterprise_leads').insert(payload).select().single();
    if (error) {
      console.error('Insert lead error', error);
      return NextResponse.json({ error: error.message || 'Insert failed' }, { status: 500 });
    }

    // Try to send confirmation email asynchronously (don't block on failure)
    trySendConfirmation(email, company).catch((e) => console.warn('Email send failed', e));

    return NextResponse.json({ success: true, lead: data });
  } catch (err: any) {
    console.error('Lead save error', err);
    return NextResponse.json({ error: err?.message || 'Save failed' }, { status: 500 });
  }
}
