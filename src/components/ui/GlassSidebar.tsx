'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const menuItems = [
  { label: 'Dashboard', href: '/dashboard', icon: '📊' },
  { label: 'Projects', href: '/projects', icon: '🏗️' },
  { label: 'Tasks', href: '/tasks', icon: '✓' },
  { label: 'Documents', href: '/documents', icon: '📄' },
  { label: 'Notes', href: '/notes', icon: '📝' },
  { label: 'Team', href: '/team', icon: '👥' },
  { label: 'Activity', href: '/activity', icon: '📈' },
  { label: 'Analytics', href: '/analytics', icon: '📊' },
  { label: 'AI Chat', href: '/ai', icon: '🤖' },
  { label: 'Settings', href: '/settings', icon: '⚙️' },
  { label: 'Admin', href: '/admin', icon: '👨‍💼' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside
      className={`${
        isCollapsed ? 'w-20' : 'w-64'
      } bg-white/10 backdrop-blur-xl border-r border-white/20 h-screen sticky top-0 p-4 transition-all duration-300 flex flex-col`}
    >
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="mb-8 text-white hover:bg-white/10 p-2 rounded-lg transition"
      >
        {isCollapsed ? '→' : '←'}
      </button>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-4 px-4 py-3 rounded-lg transition ${
                isActive
                  ? 'bg-blue-500/40 text-white border border-blue-400/50'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              {!isCollapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-white/20">
        <Link
          href="/settings"
          className="flex items-center gap-4 px-4 py-3 text-blue-100 hover:bg-white/10 rounded-lg transition"
        >
          <span className="text-xl">⚙️</span>
          {!isCollapsed && <span>Settings</span>}
        </Link>
      </div>
    </aside>
  );
}