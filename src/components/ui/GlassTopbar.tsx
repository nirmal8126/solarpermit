'use client';

import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Topbar() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        setProfile(data);
      }
    };

    getUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <header className="bg-white/10 backdrop-blur-xl border-b border-white/20 sticky top-0 z-40">
      <div className="px-8 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">SolarPermit</h1>
        </div>

        <div className="flex items-center gap-4 relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-3 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white transition"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
              {profile?.full_name?.charAt(0) || '?'}
            </div>
            <span className="text-sm font-medium">{profile?.full_name || 'User'}</span>
            <span className="text-xs">▼</span>
          </button>

          {isOpen && (
            <div className="absolute right-0 top-14 bg-white/20 backdrop-blur-xl border border-white/30 rounded-lg shadow-lg overflow-hidden w-48">
              <div className="px-4 py-3 border-b border-white/20">
                <p className="text-white text-sm font-medium">{profile?.full_name}</p>
                <p className="text-blue-100 text-xs">{user?.email}</p>
              </div>
              <nav className="space-y-1 p-2">
                <a
                  href="/settings"
                  className="block px-4 py-2 text-blue-100 hover:bg-white/10 rounded transition text-sm"
                >
                  Settings
                </a>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-red-200 hover:bg-red-500/20 rounded transition text-sm"
                >
                  Logout
                </button>
              </nav>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}