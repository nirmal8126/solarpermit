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
    <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
      <div className="px-8 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">{profile?.full_name ? `Welcome back, ${profile.full_name.split(' ')[0]}!` : 'Dashboard'}</h1>
        </div>

        <div className="flex items-center gap-4 relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 hover:bg-gray-50 px-3 py-2 rounded-lg transition"
          >
            <div className="w-9 h-9 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
              {profile?.full_name?.charAt(0) || '?'}
            </div>
            <span className="text-sm font-medium text-gray-700">{profile?.full_name || 'User'}</span>
            <span className="text-xs">▼</span>
          </button>

          {isOpen && (
            <div className="absolute right-0 top-14 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden w-48">
              <div className="px-4 py-3 border-b border-gray-200">
                <p className="text-gray-900 text-sm font-medium">{profile?.full_name}</p>
                <p className="text-gray-500 text-xs">{user?.email}</p>
              </div>
              <nav className="space-y-1 p-2">
                <a
                  href="/settings"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded transition text-sm"
                >
                  Settings
                </a>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded transition text-sm"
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