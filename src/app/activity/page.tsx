'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Sidebar from '@/components/ui/GlassSidebar';
import Topbar from '@/components/ui/GlassTopbar';

export default function ActivityPage() {
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push('/login');
          return;
        }

        const response = await fetch('/api/activity');
        const data = await response.json();
        if (data.activity) {
          setActivity(data.activity);
        }
      } catch (error) {
        console.error('Failed to fetch activity:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivity();
  }, [router]);

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <main className="flex-1 p-8 overflow-auto">
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Activity</h1>
              <p className="text-blue-100">Track all activities across your projects</p>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-blue-100">Loading activity...</p>
              </div>
            ) : activity.length === 0 ? (
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-12 text-center">
                <p className="text-blue-100 text-lg">No activity yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activity.map((item) => (
                  <div key={item.id} className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-white font-semibold">{item.message}</p>
                        <p className="text-blue-100 text-sm mt-1">{item.type}</p>
                      </div>
                      <span className="text-blue-100 text-xs">
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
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
