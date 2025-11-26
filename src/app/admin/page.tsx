'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Sidebar from '@/components/ui/GlassSidebar';
import Topbar from '@/components/ui/GlassTopbar';

export default function AdminPage() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkAdminAccess = async () => {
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

        if (profile?.role !== 'admin') {
          router.push('/dashboard');
          return;
        }

        setIsAdmin(true);

        const response = await fetch('/api/admin');
        const data = await response.json();
        if (data.companies) {
          setCompanies(data.companies);
        }
      } catch (error) {
        console.error('Failed to fetch admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAdminAccess();
  }, [router]);

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <main className="flex-1 p-8 overflow-auto">
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Admin Panel</h1>
              <p className="text-blue-100">Manage system and companies</p>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-blue-100">Loading...</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8">
                  <h2 className="text-2xl font-bold text-white mb-6">Companies</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left text-blue-100 border-b border-white/20">
                          <th className="px-4 py-3">Company Name</th>
                          <th className="px-4 py-3">Slug</th>
                          <th className="px-4 py-3">Created</th>
                        </tr>
                      </thead>
                      <tbody>
                        {companies.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="px-4 py-3 text-center text-blue-100">
                              No companies yet
                            </td>
                          </tr>
                        ) : (
                          companies.map((company) => (
                            <tr key={company.id} className="border-b border-white/10 hover:bg-white/5">
                              <td className="px-4 py-3 text-white">{company.name}</td>
                              <td className="px-4 py-3 text-blue-100">{company.slug}</td>
                              <td className="px-4 py-3 text-blue-100">
                                {new Date(company.created_at).toLocaleDateString()}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
