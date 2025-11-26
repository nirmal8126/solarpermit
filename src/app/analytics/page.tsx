'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Sidebar from '@/components/ui/GlassSidebar';
import Topbar from '@/components/ui/GlassTopbar';

export default function AnalyticsPage() {
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
      }
    };

    checkAuth();
  }, [router]);

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <main className="flex-1 p-8 overflow-auto">
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Analytics</h1>
              <p className="text-blue-100">View your project analytics and insights</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8">
                <h2 className="text-xl font-bold text-white mb-6">Project Completion</h2>
                <div className="h-64 flex items-center justify-center text-blue-100">
                  Chart coming soon...
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8">
                <h2 className="text-xl font-bold text-white mb-6">Task Status</h2>
                <div className="h-64 flex items-center justify-center text-blue-100">
                  Chart coming soon...
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
