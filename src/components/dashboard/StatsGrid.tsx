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
    { label: 'Projects', value: stats.projects, icon: '🏗️', color: 'from-blue-400 to-blue-600' },
    { label: 'Tasks', value: stats.tasks, icon: '✓', color: 'from-green-400 to-green-600' },
    { label: 'Documents', value: stats.documents, icon: '📄', color: 'from-purple-400 to-purple-600' },
    { label: 'Team Members', value: stats.team, icon: '👥', color: 'from-orange-400 to-orange-600' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statItems.map((stat) => (
        <div
          key={stat.label}
          className={`bg-gradient-to-br ${stat.color} rounded-2xl p-6 shadow-lg`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-white/80 text-sm font-medium">{stat.label}</p>
              <p className="text-white text-3xl font-bold mt-2">
                {loading ? '-' : stat.value}
              </p>
            </div>
            <span className="text-4xl">{stat.icon}</span>
          </div>
        </div>
      ))}
    </div>
  );
}