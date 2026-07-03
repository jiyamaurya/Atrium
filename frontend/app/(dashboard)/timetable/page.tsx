'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Modal } from '@/components/Modal';
import { Skeleton } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';
import { subjectColor, getDayName, cn } from '@/lib/utils';
import type { TimetableEntry } from '@/lib/types';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
const SLOTS = ['09:00', '10:30', '13:00', '14:30', '16:00'];

interface FormState {
  day: string;
  time: string;
  subject: string;
  room: string;
  teacher: string;
}

export default function TimetablePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const isAdmin = user?.role === 'admin';
  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TimetableEntry | null>(null);
  const [form, setForm] = useState<FormState>({ day: 'Monday', time: '09:00', subject: '', room: '', teacher: '' });

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/timetable');
      setEntries(data.entries || []);
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const grid = useMemo(() => {
    const map = new Map<string, TimetableEntry>();
    entries.forEach((e) => map.set(`${e.day}-${e.time}`, e));
    return map;
  }, [entries]);

  const today = getDayName();

  function openAdd() {
    setEditing(null);
    setForm({ day: today, time: '09:00', subject: '', room: '', teacher: '' });
    setModalOpen(true);
  }
  function openEdit(e: TimetableEntry) {
    setEditing(e);
    setForm({ day: e.day, time: e.time, subject: e.subject, room: e.room || '', teacher: e.teacher || '' });
    setModalOpen(true);
  }

  async function save() {
    try {
      if (editing) {
        await api.put(`/timetable/${editing._id}`, form);
        toast('Class updated', 'success');
      } else {
        await api.post('/timetable', form);
        toast('Class added', 'success');
      }
      setModalOpen(false);
      load();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this class?')) return;
    try {
      await api.delete(`/timetable/${id}`);
      toast('Class removed', 'success');
      load();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Weekly Timetable"
        description="Your class schedule at a glance. Today is highlighted."
        action={
          isAdmin && (
            <button onClick={openAdd} className="btn btn-primary">
              <Plus size={16} /> Add Class
            </button>
          )
        }
      />

      {loading ? (
        <div className="card p-4">
          <Skeleton className="h-96" />
        </div>
      ) : entries.length === 0 ? (
        <div className="card p-8">
          <EmptyState
            title="No classes scheduled yet"
            description={isAdmin ? 'Add your first class to get started.' : 'Once admin publishes the timetable, classes appear here.'}
            action={isAdmin ? <button onClick={openAdd} className="btn btn-primary"><Plus size={16} /> Add Class</button> : undefined}
          />
        </div>
      ) : (
        <div className="card p-4 overflow-x-auto">
          <div className="min-w-[760px] grid" style={{ gridTemplateColumns: '80px repeat(6, minmax(0, 1fr))' }}>
            {/* Header row */}
            <div />
            {DAYS.map((d) => (
              <div
                key={d}
                className={cn(
                  'text-center py-3 text-xs font-bold uppercase tracking-wider rounded-t-xl',
                  d === today && 'ring-2 ring-[var(--accent)]',
                )}
                style={{
                  background: d === today ? 'color-mix(in srgb, var(--accent) 14%, transparent)' : 'transparent',
                  color: d === today ? 'var(--accent)' : 'var(--text-muted)',
                }}
              >
                {d.slice(0, 3)}
                {d === today && <span className="block text-[10px] font-normal normal-case mt-0.5">today</span>}
              </div>
            ))}

            {/* Time rows */}
            {SLOTS.map((slot) => (
              <React.Fragment key={slot}>
                <div
                  className="text-xs font-mono py-3 pr-2 text-right"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {slot}
                </div>
                {DAYS.map((day) => {
                  const entry = grid.get(`${day}-${slot}`);
                  return (
                    <div key={day} className="px-1.5 py-1.5">
                      {entry ? (
                        <div
                          className={cn(
                            'rounded-xl p-2.5 text-xs h-full flex flex-col gap-1 group relative cursor-pointer card-hover',
                          )}
                          style={{
                            background: `color-mix(in srgb, ${subjectColor(entry.subject)} 18%, transparent)`,
                            borderLeft: `3px solid ${subjectColor(entry.subject)}`,
                          }}
                        >
                          <div className="font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                            {entry.subject}
                          </div>
                          <div style={{ color: 'var(--text-muted)' }} className="truncate">
                            {entry.room}
                          </div>
                          {entry.teacher && (
                            <div style={{ color: 'var(--text-muted)' }} className="truncate text-[10px]">
                              {entry.teacher}
                            </div>
                          )}
                          {isAdmin && (
                            <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                              <button
                                onClick={() => openEdit(entry)}
                                className="p-1 rounded-md"
                                style={{ background: 'var(--bg-surface)' }}
                              >
                                <Pencil size={11} />
                              </button>
                              <button
                                onClick={() => remove(entry._id)}
                                className="p-1 rounded-md"
                                style={{ background: 'var(--bg-surface)', color: 'var(--danger)' }}
                              >
                                <Trash2 size={11} />
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div
                          className="rounded-xl h-full min-h-[60px] flex items-center justify-center text-xs opacity-50"
                          style={{ border: '1px dashed var(--bg-border)', color: 'var(--text-muted)' }}
                        >
                          {isAdmin && (
                            <button
                              onClick={() => {
                                setEditing(null);
                                setForm({ day, time: slot, subject: '', room: '', teacher: '' });
                                setModalOpen(true);
                              }}
                              className="opacity-0 hover:opacity-100 transition-opacity"
                            >
                              <Plus size={14} />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit class' : 'Add new class'}
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Day</label>
              <select className="input" value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>
                {DAYS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Time</label>
              <select className="input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })}>
                {SLOTS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Subject</label>
            <input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Room</label>
              <input className="input" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
            </div>
            <div>
              <label className="label">Teacher</label>
              <input className="input" value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={save}>{editing ? 'Save changes' : 'Add class'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}