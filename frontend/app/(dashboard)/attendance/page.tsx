'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { PageHeader } from '@/components/PageHeader';
import { Skeleton } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';
import { attendanceColor, formatDate } from '@/lib/utils';
import { CalendarDays, BarChart3 } from 'lucide-react';
import type { AttendanceRecord } from '@/lib/types';

interface SubjectStat {
  subject: string;
  total: number;
  present: number;
  absent: number;
  pct: number;
}

export default function AttendancePage() {
  const { toast } = useToast();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/attendance')
      .then((r) => setRecords(r.data.attendance || []))
      .catch((e) => toast(getErrorMessage(e), 'error'))
      .finally(() => setLoading(false));
  }, []);

  const stats: SubjectStat[] = useMemo(() => {
    const map = new Map<string, SubjectStat>();
    for (const r of records) {
      if (!map.has(r.subject)) map.set(r.subject, { subject: r.subject, total: 0, present: 0, absent: 0, pct: 0 });
      const s = map.get(r.subject)!;
      s.total++;
      if (r.status === 'present') s.present++;
      else s.absent++;
      s.pct = Math.round((s.present / s.total) * 100);
    }
    return Array.from(map.values()).sort((a, b) => b.pct - a.pct);
  }, [records]);

  const overallPct = stats.length ? Math.round(stats.reduce((a, s) => a + s.pct, 0) / stats.length) : 0;

  // Heatmap: last 30 days per subject
  const heatmap = useMemo(() => {
    const last30 = Array.from({ length: 30 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      return d.toISOString().slice(0, 10);
    });
    const grid: { date: string; bySubject: Record<string, 'present' | 'absent' | 'none'> }[] = [];
    for (const date of last30) {
      const bySubject: Record<string, 'present' | 'absent' | 'none'> = {};
      for (const s of stats) {
        const r = records.find((x) => x.subject === s.subject && x.date?.slice(0, 10) === date);
        bySubject[s.subject] = r ? r.status : 'none';
      }
      grid.push({ date, bySubject });
    }
    return grid;
  }, [stats, records]);

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader title="Attendance" description="Visualize your attendance across subjects and stay above 75%." />

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-96" />
        </div>
      ) : records.length === 0 ? (
        <div className="card p-8">
          <EmptyState
            icon={<CalendarDays size={28} />}
            title="No attendance records yet"
            description="Once attendance is logged, you'll see beautiful charts and heatmaps here."
          />
        </div>
      ) : (
        <>
          {/* Overall */}
          <div className="card p-5 mb-5">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ border: `4px solid ${attendanceColor(overallPct)}` }}>
                <span className="font-display font-extrabold text-xl" style={{ color: attendanceColor(overallPct) }}>
                  {overallPct}%
                </span>
              </div>
              <div>
                <div className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                  Overall attendance
                </div>
                <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Across {stats.length} subjects • {records.length} total classes
                </div>
              </div>
            </div>
          </div>

          {/* Subject cards with donuts */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
            {stats.map((s) => {
              const data = [
                { name: 'Present', value: s.present },
                { name: 'Absent', value: s.absent },
              ];
              return (
                <div key={s.subject} className="card card-hover p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      {s.subject}
                    </h3>
                    <span className="text-2xl font-extrabold" style={{ color: attendanceColor(s.pct) }}>
                      {s.pct}%
                    </span>
                  </div>
                  <div className="relative h-32">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data}
                          innerRadius={36}
                          outerRadius={56}
                          paddingAngle={2}
                          dataKey="value"
                          startAngle={90}
                          endAngle={-270}
                          stroke="none"
                        >
                          <Cell fill={attendanceColor(s.pct)} />
                          <Cell fill="var(--bg-border)" />
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--bg-border)',
                            borderRadius: 8,
                            fontSize: 12,
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {s.present}/{s.total}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                    <div className="p-2 rounded-lg" style={{ background: 'var(--bg-primary)' }}>
                      <div style={{ color: 'var(--text-muted)' }}>Present</div>
                      <div className="font-bold text-base" style={{ color: 'var(--success)' }}>{s.present}</div>
                    </div>
                    <div className="p-2 rounded-lg" style={{ background: 'var(--bg-primary)' }}>
                      <div style={{ color: 'var(--text-muted)' }}>Absent</div>
                      <div className="font-bold text-base" style={{ color: 'var(--danger)' }}>{s.absent}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detail table */}
          <div className="card p-5 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 size={18} style={{ color: 'var(--accent)' }} />
              <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                Subject breakdown
              </h2>
            </div>
            <div className="overflow-hidden rounded-xl" style={{ border: '1px solid var(--bg-border)' }}>
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: 'var(--bg-primary)' }}>
                    {['Subject', 'Total', 'Present', 'Absent', '%'].map((h) => (
                      <th key={h} className="text-left px-4 py-2.5 font-semibold" style={{ color: 'var(--text-muted)' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {stats.map((s) => (
                    <tr key={s.subject} style={{ borderTop: '1px solid var(--bg-border)' }}>
                      <td className="px-4 py-3 font-semibold" style={{ color: 'var(--text-primary)' }}>{s.subject}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>{s.total}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--success)' }}>{s.present}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--danger)' }}>{s.absent}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-border)' }}>
                            <div
                              className="h-full"
                              style={{
                                width: `${s.pct}%`,
                                background: attendanceColor(s.pct),
                              }}
                            />
                          </div>
                          <span className="font-bold" style={{ color: attendanceColor(s.pct) }}>{s.pct}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Heatmap calendar */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <CalendarDays size={18} style={{ color: 'var(--accent)' }} />
              <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                Last 30 days
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr>
                    <th className="text-left px-2 py-2" style={{ color: 'var(--text-muted)' }}>Subject</th>
                    {heatmap.map((d) => (
                      <th key={d.date} className="px-1 py-2 text-center" style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                        {d.date.slice(8)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {stats.map((s) => (
                    <tr key={s.subject}>
                      <td className="px-2 py-1 font-semibold whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>
                        {s.subject}
                      </td>
                      {heatmap.map((d) => {
                        const status = d.bySubject[s.subject];
                        const bg =
                          status === 'present'
                            ? 'var(--success)'
                            : status === 'absent'
                            ? 'var(--danger)'
                            : 'var(--bg-border)';
                        return (
                          <td key={d.date} className="px-0.5 py-1">
                            <div
                              className="w-4 h-4 rounded mx-auto"
                              style={{ background: bg, opacity: status === 'none' ? 0.3 : 1 }}
                              title={`${formatDate(d.date)} — ${status}`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center gap-3 mt-4 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded" style={{ background: 'var(--success)' }} /> Present</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded" style={{ background: 'var(--danger)' }} /> Absent</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded opacity-30" style={{ background: 'var(--bg-border)' }} /> No class</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}