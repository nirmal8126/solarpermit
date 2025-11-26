'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function StatsGrid() {
  const [stats, setStats] = useState({
    projects: 0,
    tasks: 0,
    documents: 0,
    team: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profile } = await supabase
          .from('profiles')
          .select('company_id')
          .eq('id', user.id)
          .single();

        if (!profile?.company_id) return;

        // Get projects count
        const { count: projectsCount } = await supabase
          .from('projects')
          .select('*', { count: 'exact', head: true })
          .eq('company_id', profile.company_id);

        // Get tasks count
        const { count: tasksCount } = await supabase
          .from('project_tasks')
          .select('id', { count: 'exact', head: true })
          .in('project_id', 
            await supabase
              .from('projects')
              .select('id')
              .eq('company_id', profile.company_id)
              .then(res => res.data?.map(p => p.id) || [])
          );

        // Get documents count
        const { count: documentsCount } = await supabase
          .from('project_documents')
          .select('id', { count: 'exact', head: true })
          .in('project_id',
            await supabase
              .from('projects')
              .select('id')
              .eq('company_id', profile.company_id)
              .then(res => res.data?.map(p => p.id) || [])
          );

        // Get team count
        const { count: teamCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('company_id', profile.company_id);

        setStats({
          projects: projectsCount || 0,
          tasks: tasksCount || 0,
          documents: documentsCount || 0,
          team: teamCount || 0,
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statItems = [
    { label: 'Projects', value: stats.projects, icon: '🏗️', color: 'bg-cyan-50', textColor: 'text-cyan-600', iconBg: 'bg-cyan-100' },
    { label: 'Tasks', value: stats.tasks, icon: '✓', color: 'bg-green-50', textColor: 'text-green-600', iconBg: 'bg-green-100' },
    { label: 'Documents', value: stats.documents, icon: '📄', color: 'bg-purple-50', textColor: 'text-purple-600', iconBg: 'bg-purple-100' },
    { label: 'Team Members', value: stats.team, icon: '👥', color: 'bg-orange-50', textColor: 'text-orange-600', iconBg: 'bg-orange-100' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statItems.map((stat) => (
        <div
          key={stat.label}
          className={`${stat.color} border border-gray-200 rounded-xl p-5`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className={`${stat.iconBg} w-10 h-10 rounded-lg flex items-center justify-center`}>
              <span className="text-xl">{stat.icon}</span>
            </div>
          </div>
          <div>
            <p className={`${stat.textColor} text-2xl font-bold`}>
              {loading ? '-' : stat.value}
            </p>
            <p className="text-gray-600 text-xs mt-1 font-medium">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}