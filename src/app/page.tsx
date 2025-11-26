"use client";

import Link from 'next/link';
import Logo from '@/components/Logo';
import { useState, FormEvent } from 'react';

export default function Home() {
  return (
    <div className="bg-white">
      <header className="border-b bg-gradient-to-r from-slate-900 via-slate-800 to-black text-white">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label="Home">
              <Logo className="h-9" />
            </Link>
            <nav className="hidden md:flex gap-6 text-slate-200">
              <a href="#features" className="hover:text-white">Features</a>
              <a href="#customers" className="hover:text-white">Customers</a>
              <a href="#pricing" className="hover:text-white">Pricing</a>
              <a href="#contact" className="hover:text-white">Contact</a>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login" className="px-4 py-2 text-sm rounded bg-white/10 hover:bg-white/20">Sign in</Link>
            <Link href="/signup" className="px-4 py-2 text-sm rounded bg-green-500 hover:bg-green-600">Get started</Link>
          </div>
        </div>
      </header>

      <main className="bg-gradient-to-b from-slate-900 via-slate-800 to-black text-white">
        <section className="max-w-7xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4">Enterprise-grade solar permitting, simplified</h1>
            <p className="text-slate-300 max-w-xl mb-6">Automate plan generation, speed AHJ approvals, and centralize multi-site operations with a secure, auditable platform built for solar teams.</p>

            <div className="flex gap-4">
              <Link href="/signup" className="px-6 py-3 bg-green-500 hover:bg-green-600 rounded-lg font-semibold">Start free trial</Link>
              <a href="#contact" className="px-6 py-3 bg-white/10 rounded-lg">Contact sales</a>
            </div>

            <div className="mt-8 flex flex-wrap gap-6 text-sm text-slate-300">
              <div>Trusted by installers and EPCs</div>
              <div>ISO-level security</div>
              <div>SLA-backed support</div>
            </div>
          </div>

          <div className="bg-white/5 rounded-lg p-6">
            <div className="text-sm text-slate-300 mb-4">Request a demo</div>
            <ContactForm />
          </div>
        </section>

        <section id="product" className="max-w-7xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold mb-6">What SolarPermit Does</h2>
          <p className="text-slate-300 max-w-3xl mb-8">SolarPermit automates the most time-consuming parts of residential and commercial solar deployments: from rapid site intake and roof analysis through permit-ready plan set generation, AHJ-aware checklists, and interconnection readiness. We provide the tools and integrations to make your permitting and interconnection workflows predictable, auditable, and fast.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-white/5 rounded">
              <h3 className="font-semibold text-white">Rapid Site Intake</h3>
              <p className="text-slate-300 text-sm">Capture site details, upload photos, and generate a site record in seconds. Reduce back-and-forth with clear data collection and validation.</p>
            </div>
            <div className="p-6 bg-white/5 rounded">
              <h3 className="font-semibold text-white">Automated Plan Sets</h3>
              <p className="text-slate-300 text-sm">Create permit-ready PDFs and single-line diagrams automatically from collected site and equipment data, with export options for AHJ submission.</p>
            </div>
            <div className="p-6 bg-white/5 rounded">
              <h3 className="font-semibold text-white">AHJ & Utility Intelligence</h3>
              <p className="text-slate-300 text-sm">Lookup jurisdictional requirements and utility interconnection rules to ensure each submission meets local standards and reduces rejections.</p>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-white/5 rounded">
              <h4 className="font-semibold text-white">What We Provide</h4>
              <ul className="mt-3 text-slate-300 list-disc list-inside text-sm space-y-1">
                <li>PDF plan-set generation and download</li>
                <li>AHJ checklist and permit requirement guidance</li>
                <li>Utility interconnection readiness and rate lookups</li>
                <li>Project, document, and activity tracking with audit logs</li>
                <li>Multi-tenant support and role-based access control</li>
              </ul>
            </div>

            <div className="p-6 bg-white/5 rounded">
              <h4 className="font-semibold text-white">How We Improve Experience</h4>
              <ul className="mt-3 text-slate-300 list-disc list-inside text-sm space-y-1">
                <li>Reduce permit cycle time with pre-validated submissions</li>
                <li>Lower ROI time by automating repeated tasks</li>
                <li>Improve handoffs between design, permitting, and field teams</li>
                <li>Centralize documentation for audits and inspections</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="use-cases" className="max-w-7xl mx-auto px-6 py-12">
          <h2 className="text-2xl font-bold mb-6">Use Cases</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-white/5 rounded">
              <h3 className="font-semibold text-white">Installers</h3>
              <p className="text-slate-300 text-sm">Faster permits and fewer revisions — accelerate project turnarounds.</p>
            </div>
            <div className="p-6 bg-white/5 rounded">
              <h3 className="font-semibold text-white">EPCs</h3>
              <p className="text-slate-300 text-sm">Scale multi-site deployments with centralized controls and reporting.</p>
            </div>
            <div className="p-6 bg-white/5 rounded">
              <h3 className="font-semibold text-white">Utilities & AHJs</h3>
              <p className="text-slate-300 text-sm">Receive consistent submissions and reduce processing overheads.</p>
            </div>
          </div>
        </section>

        <section id="integrations" className="max-w-7xl mx-auto px-6 py-12">
          <h2 className="text-2xl font-bold mb-6">Integrations</h2>
          <p className="text-slate-300 mb-6">Connect with your existing systems — ERP, CRM, storage, and grid data providers via API and webhooks.</p>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4 text-sm text-slate-300">
            <div className="p-3 bg-white/5 rounded">Supabase</div>
            <div className="p-3 bg-white/5 rounded">Stripe</div>
            <div className="p-3 bg-white/5 rounded">ArcGIS</div>
            <div className="p-3 bg-white/5 rounded">Utility APIs</div>
            <div className="p-3 bg-white/5 rounded">S3 / Storage</div>
            <div className="p-3 bg-white/5 rounded">Webhooks</div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/6 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400">
          <div className="flex items-center gap-4">
            <Logo className="h-8" />
            <div>© {new Date().getFullYear()} SolarPermit</div>
          </div>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ContactForm() {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [teamSize, setTeamSize] = useState('1-10');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const submit = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/enterprise/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, company, team_size: teamSize, message }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Submit failed');
      setFeedback('Thanks — we will contact you shortly.');
      setEmail(''); setCompany(''); setTeamSize('1-10'); setMessage('');
    } catch (err: any) {
      setFeedback(err?.message || 'Submit failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="block text-xs text-slate-300">Work email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="w-full mt-1 px-3 py-2 bg-white/5 rounded" required />
      </div>
      <div>
        <label className="block text-xs text-slate-300">Company</label>
        <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Your Company, Inc." className="w-full mt-1 px-3 py-2 bg-white/5 rounded" />
      </div>
      <div>
        <label className="block text-xs text-slate-300">Team size</label>
        <select value={teamSize} onChange={(e) => setTeamSize(e.target.value)} className="w-full mt-1 px-3 py-2 bg-white/5 rounded">
          <option>1-10</option>
          <option>11-50</option>
          <option>51-200</option>
          <option>201+</option>
        </select>
      </div>
      <div>
        <label className="block text-xs text-slate-300">Message (optional)</label>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} className="w-full mt-1 px-3 py-2 bg-white/5 rounded" rows={3} />
      </div>

      <div className="flex gap-2">
        <button type="submit" disabled={loading || !email} className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 rounded">{loading ? 'Sending...' : 'Request demo'}</button>
        <Link href="/signup" className="px-4 py-2 bg-white/10 rounded">Start trial</Link>
      </div>
      {feedback && <div className="mt-2 text-sm text-green-200">{feedback}</div>}
    </form>
  );
}