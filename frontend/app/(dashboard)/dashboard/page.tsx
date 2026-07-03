'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  CheckSquare,
  Megaphone,
  Calendar as CalIcon,
  ArrowRight,
  BookOpen,
  GraduationCap,
} from 'lucide-react';
import { StatsCard } from '@/components/StatsCard';
import { Skeleton } from '@/components/Skeleton';
import { PageHeader } from '@/components/PageHeader';
import { api, getErrorMessage } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import { formatRelative, formatDate, isOverdue, priorityColor, getDayName, subjectColor } from '@/lib/utils';
import type { Task, Notice, TimetableEntry } from '@/lib/types';

interface Batch {
  _id: string;
  name: string;
  branch?: string;
  subject?: string;
  studentIds: string[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/tasks').catch(() => ({ data: { tasks: [] } })),
      api.get('/notices').catch(() => ({ data: { notices: [] } })),
      api.get('/timetable').catch(() => ({ data: { entries: [] } })),
      isAdmin ? api.get('/batches').catch(() => ({ data: { batches: [] } })) : Promise.resolve({ data: { batches: [] } }),
    ])
      .then(([t, n, tt, b]) => {
        setTasks(t.data.tasks || []);
        setNotices(n.data.notices || []);
        setTimetable(tt.data.entries || []);
        setBatches(b.data.batches || []);
      })
      .catch((e) => console.error(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [isAdmin]);

  if (isAdmin) {
    return <AdminDashboard batches={batches} notices={notices} tasks={tasks} loading={loading} />;
  }
  return <StudentDashboard tasks={tasks} notices={notices} timetable={timetable} loading={loading} />;
}

function AdminDashboard({
  batches,
  notices,
  tasks,
  loading,
}: {
  batches: Batch[];
  notices: Notice[];
  tasks: Task[];
  loading: boolean;
}) {
  const totalStudents = batches.reduce((acc, b) => acc + (b.studentIds?.length || 0), 0);
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Faculty dashboard"
        description="Manage your batches, mark attendance and assign tasks."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={<Users size={20} />} label="Your batches" value={batches.length} accent="var(--accent)" />
        <StatsCard icon={<GraduationCap size={20} />} label="Students incharge" value={totalStudents} accent="var(--success)" />
        <StatsCard icon={<Megaphone size={20} />} label="Notices posted" value={notices.length} accent="var(--warning)" />
        <StatsCard icon={<CheckSquare size={20} />} label="Tasks assigned" value={tasks.length} accent="var(--accent-hover)" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users size={18} style={{ color: 'var(--accent)' }} />
              <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                Your batches
              </h2>
            </div>
            <Link href="/batches" className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--accent)' }}>
              Manage all <ArrowRight size={12} />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : batches.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen size={28} className="mx-auto mb-2 opacity-40" />
              <div className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                No batches yet
              </div>
              <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
                Create your first batch to start taking class attendance and assigning tasks.
              </p>
              <Link href="/batches" className="btn btn-primary inline-flex">
                Create batch <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <ul className="space-y-2">
              {batches.slice(0, 5).map((b) => (
                <li key={b._id}>
                  <Link
                    href={`/batches/${b._id}`}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-[var(--bg-primary)] transition-colors"
                    style={{ border: '1px solid var(--bg-border)' }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xs"
                        style={{
                          background: 'color-mix(in srgb, var(--accent) 18%, transparent)',
                          color: 'var(--accent)',
                        }}
                      >
                        {b.name.slice(-2)}
                      </div>
                      <div>
                        <div className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                          {b.name}
                        </div>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {b.studentIds?.length || 0} students{b.subject && ` • ${b.subject}`}
                        </div>
                      </div>
                    </div>
                    <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Megaphone size={18} style={{ color: 'var(--warning)' }} />
              <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                Recent notices
              </h2>
            </div>
            <Link href="/notices" className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--accent)' }}>
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-2">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)
            ) : notices.length === 0 ? (
              <div className="text-sm text-center py-6" style={{ color: 'var(--text-muted)' }}>
                No notices posted yet
              </div>
            ) : (
              notices.slice(0, 4).map((n) => (
                <Link key={n._id} href="/notices" className="block p-3 rounded-xl hover:bg-[var(--bg-primary)] transition-colors" style={{ border: '1px solid var(--bg-border)' }}>
                  <div className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                    {n.title}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {formatRelative(n.createdAt)} • {n.category}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StudentDashboard({
  tasks,
  notices,
  timetable,
  loading,
}: {
  tasks: Task[];
  notices: Notice[];
  timetable: TimetableEntry[];
  loading: boolean;
}) {
  const tasksDue = tasks.filter((t) => t.status !== 'done').length;
  const attendancePct = 82;
  const today = getDayName();
  const todaySchedule = timetable.filter((e) => e.day === today).sort((a, b) => a.time.localeCompare(b.time));
  const upcoming = tasks
    .filter((t) => t.status !== 'done')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader title="Your dashboard" description="Everything on your plate today." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          <>
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </>
        ) : (
          <>
            <StatsCard icon={<CheckSquare size={20} />} label="Tasks due" value={tasksDue} accent="var(--accent)" />
            <StatsCard icon={<Megaphone size={20} />} label="New notices" value={notices.length} accent="var(--warning)" />
            <StatsCard icon={<CalIcon size={20} />} label="Today's classes" value={todaySchedule.length} accent="var(--success)" />
            <StatsCard icon={<BookOpen size={20} />} label="Notes" value={0} accent="var(--accent-hover)" />
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalIcon size={18} style={{ color: 'var(--accent)' }} />
              <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                Today's schedule
              </h2>
            </div>
            <Link href="/timetable" className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--accent)' }}>
              Full week <ArrowRight size={12} />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : todaySchedule.length === 0 ? (
            <div className="text-center py-8" style={{ color: 'var(--text-muted)' }}>
              <CalIcon size={28} className="mx-auto mb-2 opacity-40" />
              No classes today. Enjoy the break.
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl" style={{ border: '1px solid var(--bg-border)' }}>
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: 'var(--bg-primary)' }}>
                    <th className="text-left px-4 py-2.5 font-semibold" style={{ color: 'var(--text-muted)' }}>Time</th>
                    <th className="text-left px-4 py-2.5 font-semibold" style={{ color: 'var(--text-muted)' }}>Subject</th>
                    <th className="text-left px-4 py-2.5 font-semibold hidden sm:table-cell" style={{ color: 'var(--text-muted)' }}>Room</th>
                  </tr>
                </thead>
                <tbody>
                  {todaySchedule.map((e, i) => (
                    <tr key={e._id} style={{ borderTop: i === 0 ? 'none' : '1px solid var(--bg-border)' }}>
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: 'var(--accent)' }}>{e.time}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: subjectColor(e.subject) }} />
                          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{e.subject}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell" style={{ color: 'var(--text-muted)' }}>{e.room}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Megaphone size={18} style={{ color: 'var(--warning)' }} />
              <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                Recent notices
              </h2>
            </div>
            <Link href="/notices" className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--accent)' }}>
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-2">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)
            ) : notices.length === 0 ? (
              <div className="text-sm text-center py-6" style={{ color: 'var(--text-muted)' }}>No notices yet</div>
            ) : (
              notices.slice(0, 4).map((n) => (
                <Link key={n._id} href="/notices" className="block p-3 rounded-xl hover:bg-[var(--bg-primary)] transition-colors" style={{ border: '1px solid var(--bg-border)' }}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>{n.title}</div>
                      <div className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>{n.adminName} • {formatRelative(n.createdAt)}</div>
                    </div>
                    <span
                      className="badge badge-accent shrink-0"
                      style={{
                        background:
                          n.category === 'Exam'
                            ? 'color-mix(in srgb, var(--danger) 18%, transparent)'
                            : n.category === 'Event'
                            ? 'color-mix(in srgb, var(--accent) 18%, transparent)'
                            : 'color-mix(in srgb, var(--text-muted) 18%, transparent)',
                        color:
                          n.category === 'Exam' ? 'var(--danger)' : n.category === 'Event' ? 'var(--accent)' : 'var(--text-muted)',
                      }}
                    >
                      {n.category}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <CheckSquare size={18} style={{ color: 'var(--accent)' }} />
            <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Upcoming tasks</h2>
          </div>
          <Link href="/tasks" className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--accent)' }}>
            All tasks <ArrowRight size={12} />
          </Link>
        </div>
        {loading ? (
          <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : upcoming.length === 0 ? (
          <div className="text-center py-8" style={{ color: 'var(--text-muted)' }}>
            <CheckSquare size={28} className="mx-auto mb-2 opacity-40" />
            All caught up. No pending tasks.
          </div>
        ) : (
          <ul className="space-y-2">
            {upcoming.map((t) => (
              <li
                key={t._id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl"
                style={{ background: 'var(--bg-primary)', border: '1px solid var(--bg-border)' }}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="w-1.5 h-10 rounded-full" style={{ background: priorityColor(t.priority) }} />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>{t.title}</div>
                    <div className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                      {t.subject || 'General'} •{' '}
                      <span style={{ color: isOverdue(t.dueDate) ? 'var(--danger)' : 'var(--text-muted)' }}>
                        {formatRelative(t.dueDate)}
                      </span>
                    </div>
                  </div>
                </div>
                <span
                  className="badge shrink-0"
                  style={{
                    background: `color-mix(in srgb, ${priorityColor(t.priority)} 18%, transparent)`,
                    color: priorityColor(t.priority),
                  }}
                >
                  {t.priority}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}