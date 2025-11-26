'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Tenant {
  id: string;
  name: string;
  createdAt: string;
  plan: string;
  users: number;
  projects: number;
}

const PLANS = ['free', 'starter', 'professional', 'enterprise'];

export default function TenantsPage() {
  const router = useRouter();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    const checkAccessAndFetchTenants = async () => {
      try {
        // Verify superadmin access
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push('/login');
          return;
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();

        if (profile?.role !== 'superadmin') {
          router.push('/dashboard');
          return;
        }

        // Fetch tenants
        const { data: { session } } = await supabase.auth.getSession();
        const response = await fetch('/api/superadmin/tenants', {
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
          },
        });

        if (!response.ok) throw new Error('Failed to fetch tenants');
        const data = await response.json();
        setTenants(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    checkAccessAndFetchTenants();
  }, [router]);

  const handlePlanChange = async (tenantId: string, newPlan: string) => {
    try {
      setUpdating(tenantId);
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch('/api/superadmin/tenants', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ companyId: tenantId, plan: newPlan }),
      });

      if (!response.ok) throw new Error('Failed to update plan');
      
      // Update local state
      setTenants(tenants.map(t => 
        t.id === tenantId ? { ...t, plan: newPlan } : t
      ));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUpdating(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-gray-900 to-black">
      {/* Header */}
      <div className="backdrop-blur-md bg-white/10 border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <Link href="/superadmin" className="text-red-400 hover:text-red-300 text-sm mb-2 inline-block">
                ← Back to Dashboard
              </Link>
              <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-600">
                Tenant Management
              </h1>
              <p className="text-red-200 mt-1">Manage all companies and subscriptions</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-400 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {/* Tenants Table */}
        <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Company Name</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Created</th>
                  <th className="px-6 py-4 text-center text-red-200 font-semibold">Users</th>
                  <th className="px-6 py-4 text-center text-red-200 font-semibold">Projects</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Plan</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((tenant) => (
                  <tr key={tenant.id} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 text-white font-medium">{tenant.name}</td>
                    <td className="px-6 py-4 text-gray-300 text-sm">
                      {new Date(tenant.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-block px-3 py-1 bg-blue-500/20 border border-blue-400 rounded-full text-blue-200 text-sm">
                        {tenant.users}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-block px-3 py-1 bg-purple-500/20 border border-purple-400 rounded-full text-purple-200 text-sm">
                        {tenant.projects}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={tenant.plan}
                        onChange={(e) => handlePlanChange(tenant.id, e.target.value)}
                        disabled={updating === tenant.id}
                        className="px-3 py-2 bg-gradient-to-r from-red-500/20 to-red-600/20 border border-red-400/50 rounded text-white text-sm cursor-pointer hover:border-red-400 transition-colors disabled:opacity-50"
                      >
                        {PLANS.map(plan => (
                          <option key={plan} value={plan} className="bg-gray-900">
                            {plan.charAt(0).toUpperCase() + plan.slice(1)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-red-400 hover:text-red-300 text-sm font-medium transition-colors">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {tenants.length === 0 && (
            <div className="px-6 py-12 text-center text-gray-400">
              No tenants found
            </div>
          )}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-12">
          <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6">
            <p className="text-red-200 text-sm">Total Tenants</p>
            <p className="text-3xl font-bold text-white mt-2">{tenants.length}</p>
          </div>
          <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6">
            <p className="text-red-200 text-sm">Total Users</p>
            <p className="text-3xl font-bold text-white mt-2">{tenants.reduce((sum, t) => sum + t.users, 0)}</p>
          </div>
          <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6">
            <p className="text-red-200 text-sm">Total Projects</p>
            <p className="text-3xl font-bold text-white mt-2">{tenants.reduce((sum, t) => sum + t.projects, 0)}</p>
          </div>
          <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6">
            <p className="text-red-200 text-sm">Enterprise Plans</p>
            <p className="text-3xl font-bold text-white mt-2">{tenants.filter(t => t.plan === 'enterprise').length}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
