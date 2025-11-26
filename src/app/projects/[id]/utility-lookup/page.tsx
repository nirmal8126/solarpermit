'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function UtilityLookupPage() {
  const params = useParams();
  const projectId = params.id as string;

  const [addressInput, setAddressInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProject = async () => {
      try {
        const res = await fetch(`/api/projects/${projectId}`);
        if (!res.ok) return;
        const data = await res.json();
        const addr = `${data.address_street || data.address || ''} ${data.address_city || ''}`.trim();
        setAddressInput(addr || '');
      } catch (err) {
        // ignore
      }
    };
    loadProject();
  }, [projectId]);

  const handleLookup = async () => {
    setError(null);
    setLoading(true);
    setResult(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const res = await fetch('/api/utility/lookup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ projectId, address: addressInput }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err?.error || 'Lookup failed');
      }

      const body = await res.json();
      setResult(body.result || body);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-gray-900 to-black">
      <div className="backdrop-blur-md bg-white/10 border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <Link href={`/projects/${projectId}`} className="text-blue-400 hover:text-blue-300 text-sm mb-2 inline-block">← Back</Link>
          <h1 className="text-3xl font-bold text-white">Utility Lookup</h1>
          <p className="text-blue-200 mt-1">Find utility interconnection rules, rates, and contact info for this project</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
          <label className="block text-blue-200 text-sm mb-2">Address</label>
          <div className="flex gap-3">
            <input
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
            />
            <button
              onClick={handleLookup}
              disabled={loading}
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg disabled:opacity-50"
            >
              {loading ? 'Looking up...' : 'Lookup'}
            </button>
          </div>
          {error && <div className="mt-3 text-red-400">{error}</div>}
        </div>

        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-white mb-3">Utility</h2>
              <p className="text-blue-200 mb-2">{result.utility_name}</p>
              <p className="text-gray-300 text-sm mb-4">Code: {result.utility_code}</p>

              <h3 className="text-sm font-semibold text-blue-200">Interconnection Requirements</h3>
              <pre className="text-sm text-gray-300 bg-black/10 p-3 rounded mt-2 overflow-auto">{JSON.stringify(result.interconnection_requirements, null, 2)}</pre>

              <h3 className="text-sm font-semibold text-blue-200 mt-4">Rate Schedules</h3>
              <pre className="text-sm text-gray-300 bg-black/10 p-3 rounded mt-2 overflow-auto">{JSON.stringify(result.rate_schedules, null, 2)}</pre>

              <h3 className="text-sm font-semibold text-blue-200 mt-4">Net Metering Policy</h3>
              <pre className="text-sm text-gray-300 bg-black/10 p-3 rounded mt-2 overflow-auto">{JSON.stringify(result.net_metering_policy, null, 2)}</pre>
            </div>

            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-3">Contact</h3>
              <p className="text-gray-300">Phone: {result.contact_info?.phone}</p>
              <p className="text-gray-300">Email: {result.contact_info?.email}</p>
              <p className="text-gray-300">Website: <a className="text-blue-300" href={result.contact_info?.website} target="_blank" rel="noreferrer">{result.contact_info?.website}</a></p>

              <h3 className="text-sm font-semibold text-blue-200 mt-4">Application Process</h3>
              <p className="text-gray-300 mt-2">{result.application_process}</p>

              <h3 className="text-sm font-semibold text-blue-200 mt-4">Typical Timeline</h3>
              <p className="text-gray-300 mt-2">{result.typical_timeline}</p>

              <div className="mt-6">
                <button className="w-full px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg">Save to Project</button>
              </div>
            </div>
          </div>
        )}

        {!result && (
          <div className="text-gray-400 mt-8">No utility data loaded yet. Use the address above and click Lookup.</div>
        )}
      </div>
    </div>
  );
}
