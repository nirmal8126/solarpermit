'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

type Plan = {
  id: string;
  name: string;
  status: string;
  pdf_url?: string | null;
  created_at?: string;
};

export default function PlanSetsPage() {
  const params = useParams();
  const projectId = params.id as string;

  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!projectId) return;
    setLoading(true);
    fetch(`/api/projects/${projectId}/plan-set`).then(async (res) => {
      const body = await res.json();
      if (res.ok) setPlans(body.plans || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [projectId]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Plan Sets</h1>
      {loading && <div>Loading…</div>}
      {!loading && plans.length === 0 && <div className="text-gray-400">No plan sets yet. Use the Plan Set Wizard to create one.</div>}

      <div className="mt-4 space-y-3">
        {plans.map((p) => (
          <div key={p.id} className="p-4 border rounded bg-white/5 flex justify-between items-center">
            <div>
              <div className="font-semibold text-white">{p.name}</div>
              <div className="text-sm text-green-200">{p.status} • {p.created_at}</div>
            </div>
            <div>
              {p.pdf_url ? (
                <a href={p.pdf_url} target="_blank" rel="noreferrer" className="px-3 py-2 bg-green-600 text-white rounded">Download PDF</a>
              ) : (
                <span className="px-3 py-2 bg-white/10 text-white rounded">No PDF</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
