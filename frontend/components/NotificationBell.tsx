'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Bell, Megaphone, CheckSquare, Calendar, ArrowRight, Inbox } from 'lucide-react';
import { api } from '@/lib/api';
import { formatRelative, cn } from '@/lib/utils';

interface NoticeItem {
  _id: string;
  title: string;
  category: string;
  createdAt: string;
  adminName: string;
}

interface TaskItem {
  _id: string;
  title: string;
  dueDate: string;
  priority: string;
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [n, t] = await Promise.all([
          api.get('/notices').catch(() => ({ data: { notices: [] } })),
          api.get('/tasks').catch(() => ({ data: { tasks: [] } })),
        ]);
        setNotices((n.data.notices || []).slice(0, 4));
        setTasks((t.data.tasks || []).filter((x: any) => x.status !== 'done').slice(0, 4));
      } catch {
      } finally {
        setLoading(false);
      }
    }
    load();
    // Refresh every minute
    const id = setInterval(load, 60_000);
    return () => clearInterval(id);
  }, []);

  const total = notices.length + tasks.length;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative p-2 rounded-lg"
        style={{ color: 'var(--text-primary)' }}
        aria-label="Notifications"
      >
        <Bell size={20} />
        {total > 0 && (
          <span
            className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold flex items-center justify-center"
            style={{ background: 'var(--danger)', color: '#fff' }}
          >
            {total > 9 ? '9+' : total}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-80 max-h-[480px] overflow-y-auto rounded-2xl shadow-2xl z-50 animate-fade-in"
          style={{ background: 'var(--bg-surface)', border: '1px solid var(--bg-border)' }}
        >
          <div
            className="flex items-center justify-between px-4 py-3 sticky top-0 z-10"
            style={{ borderBottom: '1px solid var(--bg-border)', background: 'var(--bg-surface)' }}
          >
            <span className="font-display font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
              Notifications
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {total} new
            </span>
          </div>

          {loading && total === 0 ? (
            <div className="p-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              Loading…
            </div>
          ) : total === 0 ? (
            <div className="p-8 text-center">
              <Inbox size={28} className="mx-auto mb-2 opacity-40" style={{ color: 'var(--text-muted)' }} />
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                All caught up
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                No new notices or tasks
              </div>
            </div>
          ) : (
            <>
              {notices.length > 0 && (
                <div>
                  <div className="px-4 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Recent notices
                  </div>
                  {notices.map((n) => (
                    <Link
                      key={n._id}
                      href="/notices"
                      onClick={() => setOpen(false)}
                      className="flex items-start gap-3 px-4 py-2.5 hover:bg-[var(--bg-primary)] transition-colors"
                    >
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          background:
                            n.category === 'Exam'
                              ? 'color-mix(in srgb, var(--danger) 14%, transparent)'
                              : n.category === 'Event'
                              ? 'color-mix(in srgb, var(--accent) 14%, transparent)'
                              : 'color-mix(in srgb, var(--text-muted) 14%, transparent)',
                          color:
                            n.category === 'Exam'
                              ? 'var(--danger)'
                              : n.category === 'Event'
                              ? 'var(--accent)'
                              : 'var(--text-muted)',
                        }}
                      >
                        <Megaphone size={14} />
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                          {n.title}
                        </div>
                        <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {n.adminName} • {formatRelative(n.createdAt)}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {tasks.length > 0 && (
                <div className={cn(notices.length > 0 && 'border-t', '')} style={{ borderColor: 'var(--bg-border)' }}>
                  <div className="px-4 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Upcoming tasks
                  </div>
                  {tasks.map((t) => (
                    <Link
                      key={t._id}
                      href="/tasks"
                      onClick={() => setOpen(false)}
                      className="flex items-start gap-3 px-4 py-2.5 hover:bg-[var(--bg-primary)] transition-colors"
                    >
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          background:
                            t.priority === 'high'
                              ? 'color-mix(in srgb, var(--danger) 14%, transparent)'
                              : t.priority === 'medium'
                              ? 'color-mix(in srgb, var(--warning) 14%, transparent)'
                              : 'color-mix(in srgb, var(--success) 14%, transparent)',
                          color:
                            t.priority === 'high'
                              ? 'var(--danger)'
                              : t.priority === 'medium'
                              ? 'var(--warning)'
                              : 'var(--success)',
                        }}
                      >
                        <CheckSquare size={14} />
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                          {t.title}
                        </div>
                        <div className="text-[11px] mt-0.5 flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                          <Calendar size={10} /> Due {formatRelative(t.dueDate)}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              <Link
                href="/notices"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold sticky bottom-0"
                style={{ borderTop: '1px solid var(--bg-border)', background: 'var(--bg-surface)', color: 'var(--accent)' }}
              >
                View all <ArrowRight size={12} />
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}