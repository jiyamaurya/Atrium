'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  BarChart3,
  Megaphone,
  NotebookPen,
  User,
  Settings,
  X,
  Users,
} from 'lucide-react';
import { Logo } from './Logo';
import { cn } from '@/lib/utils';
import { useAuth } from './AuthProvider';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/timetable', label: 'Timetable', icon: CalendarDays },
  { href: '/tasks', label: 'Tasks', icon: CheckSquare },
  { href: '/attendance', label: 'Attendance', icon: BarChart3 },
  { href: '/notices', label: 'Notices', icon: Megaphone },
  { href: '/notes', label: 'Notes', icon: NotebookPen },
];

const ADMIN_NAV = [
  { href: '/batches', label: 'Batches', icon: Users },
];

const TAIL_NAV = [
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-30 lg:hidden backdrop-blur-sm"
          style={{ background: 'rgba(0,0,0,0.5)' }}
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 h-screen w-72 z-40 transition-transform duration-300 lg:translate-x-0 flex flex-col',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        style={{
          background: 'var(--glass)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          borderRight: '1px solid var(--bg-border)',
        }}
      >
        <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid var(--bg-border)' }}>
          <Logo />
          <button className="lg:hidden p-1.5 rounded-md" onClick={onClose} style={{ color: 'var(--text-muted)' }}>
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3">
          <ul className="space-y-1">
            {[...NAV, ...(isAdmin ? ADMIN_NAV : []), ...TAIL_NAV].map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                    )}
                    style={{
                      background: active ? 'color-mix(in srgb, var(--accent) 14%, transparent)' : 'transparent',
                      color: active ? 'var(--accent)' : 'var(--text-muted)',
                    }}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                    {active && <span className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: 'var(--accent)' }} />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4" style={{ borderTop: '1px solid var(--bg-border)' }}>
          <div
            className="flex items-center gap-3 p-3 rounded-xl"
            style={{ background: 'var(--bg-primary)', border: '1px solid var(--bg-border)' }}
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
              style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))',
                color: 'var(--text-on-accent)',
              }}
            >
              {user?.name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                {user?.name}
              </div>
              <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                {user?.role === 'admin' ? 'Faculty' : 'Student'} • {user?.studentId}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}