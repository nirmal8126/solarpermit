"use client";

import Link from 'next/link';
import Logo from '@/components/Logo';
import { useState } from 'react';

export const metadata = {
  title: 'SolarPermit — Enterprise',
  description: 'Enterprise solar permitting platform — contact sales, sign in, or start a trial.',
};

export default function EnterpriseLanding() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-black text-white">
      <header className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
  import { useState } from 'react';
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/login" className="px-4 py-2 text-sm rounded bg-white/10 hover:bg-white/20">Sign in</Link>
          <Link href="/signup" className="px-4 py-2 text-sm rounded bg-green-500 hover:bg-green-600">Get started</Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <section>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4">Enterprise Solar Permitting, streamlined</h1>
            <p className="text-slate-300 mb-6 max-w-xl">Manage multi-site deployments, automate plan set generation and permit submissions, and give your operations team a single platform for design, permitting, and inspection tracking.</p>

            <div className="flex gap-3 items-center">
              <Link href="/signup" className="inline-flex items-center px-5 py-3 bg-green-500 hover:bg-green-600 rounded-lg font-medium">Start enterprise trial</Link>
              <Link href="#contact" className="text-sm text-slate-200 underline">Contact sales</Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 text-sm text-slate-300">
              <div>
                <div className="font-semibold text-white">SLA-backed support</div>
                24/7 support, onboarding, and priority feature requests
              </div>
              <div>
                <div className="font-semibold text-white">Multi-tenant</div>
                Manage teams, projects, and company data across your organization
              </div>
              <div>
                <div className="font-semibold text-white">Security</div>
                Role-based permissions, RLS, and SOC-ready controls
              </div>
              <div>
                <div className="font-semibold text-white">Integrations</div>
                Integrate with ERPs, CRM, and utility APIs via webhooks and APIs
              </div>
            </div>
          </section>

          <aside className="bg-white/5 border border-white/10 rounded-lg p-6">
            <div className="text-sm text-slate-300 mb-4">Request a demo or start a trial</div>
            <form className="space-y-3" onSubmit={async (e) => {
              e.preventDefault();
            }}>
              <DemoForm />
          </form>
          </aside>
        </div>

        <section id="features" className="mt-16">
          <h2 className="text-2xl font-bold mb-4">Platform highlights</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-white/5 rounded">
              <h3 className="font-semibold text-white">Automated plan sets</h3>
              <p className="text-slate-300 text-sm">Generate permit-ready plan sets programmatically and export PDFs for submission.</p>
            </div>
            <div className="p-4 bg-white/5 rounded">
              <h3 className="font-semibold text-white">AHJ & utility lookups</h3>
              <p className="text-slate-300 text-sm">Integrated AHJ and utility data to speed permitting and interconnection workflows.</p>
            </div>
            <div className="p-4 bg-white/5 rounded">
              <h3 className="font-semibold text-white">Enterprise controls</h3>
              <p className="text-slate-300 text-sm">Centralized teams, role-based access, and auditing for regulated environments.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/6 mt-12 py-8">
        <div className="max-w-6xl mx-auto px-6 text-slate-400 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <Logo className="h-8" />
            <div className="text-sm">© {new Date().getFullYear()} SolarPermit — Enterprise</div>
          </div>
          <div className="flex gap-4 text-sm">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function DemoForm() {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [teamSize, setTeamSize] = useState('1-10');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const submit = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/enterprise/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, company, team_size: teamSize }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Submit failed');
      setMessage('Thanks — we will contact you shortly.');
      setEmail(''); setCompany(''); setTeamSize('1-10');
    } catch (err: any) {
      setMessage(err.message || 'Submit failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div>
        <label className="block text-xs text-slate-300">Work email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="w-full mt-1 px-3 py-2 bg-white/5 rounded" />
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
      <div className="flex gap-2 mt-2">
        <button type="button" onClick={submit} disabled={loading || !email} className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 rounded">{loading ? 'Sending...' : 'Request demo'}</button>
        <Link href="/signup" className="px-4 py-2 bg-white/10 rounded">Start trial</Link>
      </div>
      {message && <div className="mt-3 text-sm text-green-200">{message}</div>}
    </div>
  );
}
