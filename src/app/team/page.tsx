'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Sidebar from '@/components/ui/GlassSidebar';
import Topbar from '@/components/ui/GlassTopbar';

export default function TeamPage() {
  const [team, setTeam] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push('/login');
          return;
        }

        const response = await fetch('/api/team');
        const data = await response.json();
        if (data.team) {
          setTeam(data.team);
        }
      } catch (error) {
        console.error('Failed to fetch team:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTeam();
  }, [router]);

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <main className="flex-1 p-8 overflow-auto">
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Team Members</h1>
              <p className="text-blue-100">Manage your team</p>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-blue-100">Loading team...</p>
              </div>
            ) : team.length === 0 ? (
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-12 text-center">
                <p className="text-blue-100 text-lg">No team members yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {team.map((member) => (
                  <div key={member.id} className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {member.full_name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="text-white font-semibold">{member.full_name}</p>
                        <p className="text-blue-100 text-xs">{member.email}</p>
                      </div>
                    </div>
                    <span className="inline-block px-3 py-1 bg-blue-500/20 text-blue-200 text-xs rounded-full border border-blue-500/50">
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
