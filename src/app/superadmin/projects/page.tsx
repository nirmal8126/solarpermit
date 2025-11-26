'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
  customer_name: string;
  created_at: string;
  company: {
    id: string;
    name: string;
  };
}

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-500/20 text-gray-200 border-gray-400',
  design: 'bg-blue-500/20 text-blue-200 border-blue-400',
  review: 'bg-yellow-500/20 text-yellow-200 border-yellow-400',
  approved: 'bg-green-500/20 text-green-200 border-green-400',
  submitted: 'bg-purple-500/20 text-purple-200 border-purple-400',
  completed: 'bg-emerald-500/20 text-emerald-200 border-emerald-400',
};

export default function SuperadminProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    const checkAccessAndFetchProjects = async () => {
      try {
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

        const { data: { session } } = await supabase.auth.getSession();
        const params = new URLSearchParams();
        if (statusFilter) params.append('status', statusFilter);

        const response = await fetch(`/api/superadmin/projects?${params}`, {
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
          },
        });

        if (!response.ok) throw new Error('Failed to fetch projects');
        const data = await response.json();
        setProjects(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    checkAccessAndFetchProjects();
  }, [router, statusFilter]);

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
          <Link href="/superadmin" className="text-red-400 hover:text-red-300 text-sm mb-2 inline-block">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-600">
            Projects Overview
          </h1>
          <p className="text-red-200 mt-1">Monitor all projects across all tenants</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Filters */}
        <div className="mb-8 flex gap-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-gradient-to-r from-red-500/20 to-red-600/20 border border-red-400/50 rounded-lg text-white cursor-pointer hover:border-red-400 transition-colors"
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="design">Design</option>
            <option value="review">Review</option>
            <option value="approved">Approved</option>
            <option value="submitted">Submitted</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-400 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6 hover:border-red-400/50 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex-1">{project.name}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${STATUS_COLORS[project.status] || STATUS_COLORS.draft}`}>
                  {project.status}
                </span>
              </div>

              <p className="text-gray-300 text-sm mb-4">{project.description}</p>

              <div className="space-y-2 mb-4 text-sm text-gray-300">
                <p><span className="text-red-200 font-medium">Customer:</span> {project.customer_name}</p>
                <p><span className="text-red-200 font-medium">Company:</span> {project.company.name}</p>
                <p><span className="text-red-200 font-medium">Created:</span> {new Date(project.created_at).toLocaleDateString()}</p>
              </div>

              <button className="w-full py-2 px-4 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold rounded-lg transition-all transform hover:scale-105">
                View Details
              </button>
            </div>
          ))}
        </div>

        {projects.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <p className="text-lg">No projects found</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mt-12">
          {Object.entries(STATUS_COLORS).map(([status, _]) => {
            const count = projects.filter(p => p.status === status).length;
            return (
              <div key={status} className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-lg p-4 text-center">
                <p className="text-red-200 text-sm capitalize">{status}</p>
                <p className="text-2xl font-bold text-white mt-2">{count}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
