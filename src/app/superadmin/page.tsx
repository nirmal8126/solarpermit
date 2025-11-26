'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Stats {
  totalCompanies: number;
  totalProjects: number;
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
}

export default function SuperadminPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkAccessAndFetchStats = async () => {
      try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push('/login');
          return;
        }

        // Check if user is superadmin
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();

        if (profile?.role !== 'superadmin') {
          router.push('/dashboard');
          return;
        }

        // Fetch stats
        const { data: { session } } = await supabase.auth.getSession();
        const response = await fetch('/api/superadmin/stats', {
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
          },
        });

        if (!response.ok) throw new Error('Failed to fetch stats');
        const data = await response.json();
        setStats(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    checkAccessAndFetchStats();
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-red-400 text-xl">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-gray-900 to-black">
      {/* Header */}
      <div className="backdrop-blur-md bg-white/10 border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-600">
            Platform Administration
          </h1>
          <p className="text-red-200 mt-1">Superadmin Dashboard</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Total Companies */}
          <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-8 hover:border-red-400/50 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-200 text-sm font-medium">Total Companies</p>
                <p className="text-4xl font-bold text-white mt-2">{stats?.totalCompanies || 0}</p>
              </div>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-500/20 to-red-600/20 flex items-center justify-center">
                <span className="text-2xl">🏢</span>
              </div>
            </div>
          </div>

          {/* Total Projects */}
          <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-8 hover:border-red-400/50 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-200 text-sm font-medium">Total Projects</p>
                <p className="text-4xl font-bold text-white mt-2">{stats?.totalProjects || 0}</p>
              </div>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-500/20 to-red-600/20 flex items-center justify-center">
                <span className="text-2xl">⚡</span>
              </div>
            </div>
          </div>

          {/* Total Users */}
          <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-8 hover:border-red-400/50 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-200 text-sm font-medium">Total Users</p>
                <p className="text-4xl font-bold text-white mt-2">{stats?.totalUsers || 0}</p>
              </div>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-500/20 to-red-600/20 flex items-center justify-center">
                <span className="text-2xl">👥</span>
              </div>
            </div>
          </div>

          {/* Total Revenue */}
          <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-8 hover:border-red-400/50 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-200 text-sm font-medium">Total Revenue</p>
                <p className="text-4xl font-bold text-white mt-2">${(stats?.totalRevenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-500/20 to-red-600/20 flex items-center justify-center">
                <span className="text-2xl">💰</span>
              </div>
            </div>
          </div>
        </div>

        {/* Management Sections */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tenant Management */}
          <Link href="/superadmin/tenants">
            <div className="backdrop-blur-xl bg-gradient-to-br from-red-500/20 to-red-600/10 border border-red-400/30 rounded-2xl p-8 hover:border-red-400 transition-all cursor-pointer group">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">🏢</div>
              <h3 className="text-xl font-bold text-white mb-2">Tenant Management</h3>
              <p className="text-red-200 text-sm">Manage companies, subscriptions, and users</p>
              <div className="text-red-400 text-sm mt-4 group-hover:translate-x-1 transition-transform">
                View All →
              </div>
            </div>
          </Link>

          {/* Projects Overview */}
          <Link href="/superadmin/projects">
            <div className="backdrop-blur-xl bg-gradient-to-br from-red-500/20 to-red-600/10 border border-red-400/30 rounded-2xl p-8 hover:border-red-400 transition-all cursor-pointer group">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">⚡</div>
              <h3 className="text-xl font-bold text-white mb-2">Projects Overview</h3>
              <p className="text-red-200 text-sm">Monitor all projects across tenants</p>
              <div className="text-red-400 text-sm mt-4 group-hover:translate-x-1 transition-transform">
                View All →
              </div>
            </div>
          </Link>

          {/* Orders Management */}
          <Link href="/superadmin/orders">
            <div className="backdrop-blur-xl bg-gradient-to-br from-red-500/20 to-red-600/10 border border-red-400/30 rounded-2xl p-8 hover:border-red-400 transition-all cursor-pointer group">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">📋</div>
              <h3 className="text-xl font-bold text-white mb-2">Orders Management</h3>
              <p className="text-red-200 text-sm">Track all orders and revenue</p>
              <div className="text-red-400 text-sm mt-4 group-hover:translate-x-1 transition-transform">
                View All →
              </div>
            </div>
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="mt-12 backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold rounded-lg transition-all transform hover:scale-105">
              Generate Platform Report
            </button>
            <button className="px-6 py-3 bg-gradient-to-r from-red-500/50 to-red-600/50 hover:from-red-600 hover:to-red-700 text-white font-semibold rounded-lg transition-all transform hover:scale-105 border border-red-400/50">
              Export Analytics
            </button>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-red-300/60 text-sm">
          <p>Superadmin Access • All tenant data visible • Use with caution</p>
        </div>
      </div>
    </div>
  );
}
