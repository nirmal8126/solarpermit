'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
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
  customer_email: string;
  customer_phone: string;
  address_street: string;
  address_city: string;
  address_state: string;
  address_zip: string;
  system_size_kw: number;
  created_at: string;
  updated_at: string;
}

const STATUS_OPTIONS = ['draft', 'design', 'review', 'approved', 'submitted', 'completed'];
const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-500/20 text-gray-200 border-gray-400',
  design: 'bg-blue-500/20 text-blue-200 border-blue-400',
  review: 'bg-yellow-500/20 text-yellow-200 border-yellow-400',
  approved: 'bg-green-500/20 text-green-200 border-green-400',
  submitted: 'bg-purple-500/20 text-purple-200 border-purple-400',
  completed: 'bg-emerald-500/20 text-emerald-200 border-emerald-400',
};

export default function ProjectDetailPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editData, setEditData] = useState<Partial<Project>>({});

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const response = await fetch(`/api/projects/${projectId}`);
        if (!response.ok) throw new Error('Failed to fetch project');
        const data = await response.json();
        setProject(data);
        setEditData(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [projectId]);

  const handleStatusChange = async (newStatus: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) throw new Error('Failed to update status');
      const updatedProject = await response.json();
      setProject(updatedProject);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSaveEdits = async () => {
    try {
      setUpdating(true);
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editData),
      });

      if (!response.ok) throw new Error('Failed to update project');
      const updatedProject = await response.json();
      setProject(updatedProject);
      setEditing(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-red-400 text-xl">Project not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-gray-900 to-black">
      {/* Header */}
      <div className="backdrop-blur-md bg-white/10 border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <Link href="/projects" className="text-blue-400 hover:text-blue-300 text-sm mb-2 inline-block">
            ← Back to Projects
          </Link>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white">{project.name}</h1>
              <p className="text-blue-200 mt-1">{project.description}</p>
            </div>
            <div className="ml-4">
              <select
                value={project.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className={`px-4 py-2 rounded-lg font-semibold border transition cursor-pointer ${STATUS_COLORS[project.status]}`}
              >
                {STATUS_OPTIONS.map(status => (
                  <option key={status} value={status} className="bg-gray-900">
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-400 rounded-lg text-red-200">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Information */}
            <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Customer Information</h2>
                <button
                  onClick={() => setEditing(!editing)}
                  className="px-4 py-2 bg-blue-500/20 border border-blue-400 text-blue-200 rounded-lg hover:bg-blue-500/40 transition"
                >
                  {editing ? 'Cancel' : 'Edit'}
                </button>
              </div>

              {editing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-blue-200 text-sm font-medium mb-2">Customer Name</label>
                    <input
                      type="text"
                      value={editData.customer_name || ''}
                      onChange={(e) => setEditData({ ...editData, customer_name: e.target.value })}
                      className="w-full px-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-blue-200 text-sm font-medium mb-2">Email</label>
                      <input
                        type="email"
                        value={editData.customer_email || ''}
                        onChange={(e) => setEditData({ ...editData, customer_email: e.target.value })}
                        className="w-full px-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-blue-200 text-sm font-medium mb-2">Phone</label>
                      <input
                        type="tel"
                        value={editData.customer_phone || ''}
                        onChange={(e) => setEditData({ ...editData, customer_phone: e.target.value })}
                        className="w-full px-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-gray-300">
                  <p><span className="text-blue-200 font-medium">Name:</span> {project.customer_name || 'N/A'}</p>
                  <p><span className="text-blue-200 font-medium">Email:</span> {project.customer_email || 'N/A'}</p>
                  <p><span className="text-blue-200 font-medium">Phone:</span> {project.customer_phone || 'N/A'}</p>
                </div>
              )}
            </div>

            {/* Project Address */}
            <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-white mb-6">Project Address</h3>

              {editing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-blue-200 text-sm font-medium mb-2">Street</label>
                    <input
                      type="text"
                      value={editData.address_street || ''}
                      onChange={(e) => setEditData({ ...editData, address_street: e.target.value })}
                      className="w-full px-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-blue-200 text-sm font-medium mb-2">City</label>
                      <input
                        type="text"
                        value={editData.address_city || ''}
                        onChange={(e) => setEditData({ ...editData, address_city: e.target.value })}
                        className="w-full px-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-blue-200 text-sm font-medium mb-2">State</label>
                      <input
                        type="text"
                        value={editData.address_state || ''}
                        onChange={(e) => setEditData({ ...editData, address_state: e.target.value })}
                        maxLength={2}
                        className="w-full px-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-blue-200 text-sm font-medium mb-2">Zip</label>
                      <input
                        type="text"
                        value={editData.address_zip || ''}
                        onChange={(e) => setEditData({ ...editData, address_zip: e.target.value })}
                        className="w-full px-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-gray-300">
                  <p>{project.address_street || 'N/A'}</p>
                  <p>{project.address_city}, {project.address_state} {project.address_zip}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Project Details */}
          <div className="space-y-6">
            {/* System Size */}
            <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6">
              <h3 className="text-sm font-medium text-blue-200 mb-2">System Size</h3>
              {editing ? (
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={editData.system_size_kw || ''}
                  onChange={(e) => setEditData({ ...editData, system_size_kw: parseFloat(e.target.value) })}
                  className="w-full px-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              ) : (
                <p className="text-3xl font-bold text-white">{project.system_size_kw || 0} kW</p>
              )}
            </div>

            {/* Status Timeline */}
            <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6">
              <h3 className="text-sm font-medium text-blue-200 mb-4">Status</h3>
              <div className="space-y-2">
                {STATUS_OPTIONS.map((s) => (
                  <div key={s} className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-3 ${s === project.status ? 'bg-blue-400 scale-150' : 'bg-gray-500'}`} />
                    <span className={s === project.status ? 'text-blue-300 font-semibold' : 'text-gray-500'}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Dates */}
            <div className="backdrop-blur-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6">
              <div className="space-y-4">
                <div>
                  <p className="text-blue-200 text-xs font-medium">Created</p>
                  <p className="text-white text-sm">{new Date(project.created_at).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-blue-200 text-xs font-medium">Updated</p>
                  <p className="text-white text-sm">{new Date(project.updated_at).toLocaleDateString()}</p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-2">
              <Link href={`/projects/${projectId}/ahj-lookup`} className="block">
                <button className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-lg transition">
                  AHJ Lookup
                </button>
              </Link>
              <Link href={`/projects/${projectId}/utility-lookup`} className="block">
                <button className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-semibold rounded-lg transition">
                  Utility Lookup
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Save Button */}
        {editing && (
          <div className="fixed bottom-6 right-6">
            <button
              onClick={handleSaveEdits}
              disabled={updating}
              className="px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold rounded-lg transition disabled:opacity-50"
            >
              {updating ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
