'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Users, UserPlus, Calendar, CheckSquare, Plus, X, Trash2, ArrowRight,
} from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Modal } from '@/components/Modal';
import { Skeleton } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';
import { formatDate, attendanceColor } from '@/lib/utils';

interface Student {
  _id: string;
  name: string;
  email: string;
  studentId: string;
  branch?: string;
}

interface Batch {
  _id: string;
  name: string;
  enrollmentYear: string;
  branch: string;
  branchName?: string;
  section: string;
  subject?: string;
  studentIds: string[];
  adminIds: string[];
}

type Tab = 'students' | 'attendance' | 'tasks';

export default function BatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { toast } = useToast();
  const [batch, setBatch] = useState<Batch | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('students');
  const [addOpen, setAddOpen] = useState(false);
  const [identifier, setIdentifier] = useState('');

  // Attendance state
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));
  const [attendanceSubject, setAttendanceSubject] = useState('');
  const [attendanceMarks, setAttendanceMarks] = useState<Record<string, 'present' | 'absent'>>({});
  const [attendanceHistory, setAttendanceHistory] = useState<any[]>([]);
  const [savingAttendance, setSavingAttendance] = useState(false);

  // Task state
  const [taskOpen, setTaskOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    subject: '',
    description: '',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    priority: 'medium' as 'low' | 'medium' | 'high',
  });

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get(`/batches/${id}`);
      setBatch(data.batch);
      setStudents(data.students || []);
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    } finally {
      setLoading(false);
    }
  }

  async function loadAttendance() {
    try {
      const { data } = await api.get(`/batches/${id}/attendance`);
      setAttendanceHistory(data.records || []);
    } catch (e) {
      // ok
    }
  }

  useEffect(() => {
    load();
    loadAttendance();
  }, [id]);

  async function addStudent() {
    if (!identifier) return toast('Email or student ID required', 'error');
    try {
      await api.post(`/batches/${id}/students`, { identifier });
      toast('Student added to batch', 'success');
      setAddOpen(false);
      setIdentifier('');
      load();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  async function removeStudent(studentId: string) {
    if (!confirm('Remove this student from the batch?')) return;
    try {
      await api.delete(`/batches/${id}/students/${studentId}`);
      toast('Student removed', 'success');
      load();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  function toggleAllAttendance(status: 'present' | 'absent') {
    const next: Record<string, 'present' | 'absent'> = {};
    students.forEach((s) => (next[s._id] = status));
    setAttendanceMarks(next);
  }

  async function saveAttendance() {
    if (students.length === 0) return toast('No students in batch', 'error');
    setSavingAttendance(true);
    try {
      const records = students.map((s) => ({
        studentId: s._id,
        subject: attendanceSubject || batch?.subject || 'General',
        status: attendanceMarks[s._id] || 'absent',
      }));
      await api.post(`/batches/${id}/attendance`, { date: attendanceDate, records });
      toast(`Marked attendance for ${records.length} students`, 'success');
      setAttendanceMarks({});
      loadAttendance();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    } finally {
      setSavingAttendance(false);
    }
  }

  async function assignTask() {
    if (!taskForm.title) return toast('Title is required', 'error');
    try {
      const { data } = await api.post(`/batches/${id}/tasks`, taskForm);
      toast(`Task assigned to ${data.tasks?.length || students.length} students`, 'success');
      setTaskOpen(false);
      setTaskForm({ ...taskForm, title: '', description: '' });
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  if (loading || !batch) {
    return (
      <div className="max-w-7xl mx-auto">
        <Skeleton className="h-12 w-64 mb-5" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const present = Object.values(attendanceMarks).filter((s) => s === 'present').length;
  const absent = Object.values(attendanceMarks).filter((s) => s === 'absent').length;

  return (
    <div className="max-w-7xl mx-auto">
      <Link href="/batches" className="btn btn-ghost text-sm mb-4">
        <ArrowLeft size={14} /> All batches
      </Link>

      <PageHeader
        title={batch.name}
        description={`${batch.branchName || batch.branch}${batch.subject ? ' • ' + batch.subject : ''} • Section ${batch.section}`}
        action={
          <div className="flex items-center gap-2">
            <button onClick={() => setTaskOpen(true)} className="btn btn-secondary">
              <CheckSquare size={16} /> Assign task
            </button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl mb-5" style={{ background: 'var(--bg-surface)', border: '1px solid var(--bg-border)', width: 'fit-content' }}>
        {([
          { key: 'students' as const, label: 'Students', icon: Users },
          { key: 'attendance' as const, label: 'Attendance', icon: Calendar },
          { key: 'tasks' as const, label: 'Tasks', icon: CheckSquare },
        ]).map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
              style={{
                background: active ? 'var(--accent)' : 'transparent',
                color: active ? 'var(--text-on-accent)' : 'var(--text-muted)',
              }}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'students' && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                {students.length} student{students.length !== 1 ? 's' : ''} in this batch
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Add students by their email or college ID (e.g., CS-2024-0001)
              </p>
            </div>
            <button onClick={() => setAddOpen(true)} className="btn btn-primary">
              <UserPlus size={16} /> Add student
            </button>
          </div>

          {students.length === 0 ? (
            <EmptyState
              icon={<Users size={28} />}
              title="No students yet"
              description="Add students to start taking attendance and assigning tasks."
              action={
                <button onClick={() => setAddOpen(true)} className="btn btn-primary">
                  <UserPlus size={16} /> Add first student
                </button>
              }
            />
          ) : (
            <>
              {/* Mobile: card list */}
              <div className="md:hidden space-y-2">
                {students.map((s) => (
                  <div
                    key={s._id}
                    className="p-3 rounded-xl flex items-center gap-3"
                    style={{ background: 'var(--bg-primary)', border: '1px solid var(--bg-border)' }}
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0"
                      style={{
                        background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))',
                        color: 'var(--text-on-accent)',
                      }}
                    >
                      {s.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                        {s.name}
                      </div>
                      <div className="text-[11px] font-mono" style={{ color: 'var(--accent)' }}>
                        {s.studentId}
                      </div>
                      <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                        {s.email}
                      </div>
                    </div>
                    <button
                      onClick={() => removeStudent(s._id)}
                      className="p-2 rounded-md shrink-0"
                      style={{ color: 'var(--danger)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Desktop: full table */}
              <div className="hidden md:block overflow-x-auto rounded-xl" style={{ border: '1px solid var(--bg-border)' }}>
                <table className="w-full text-sm" style={{ minWidth: '600px' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-primary)' }}>
                      {['Student', 'College ID', 'Email', 'Branch', ''].map((h, i) => (
                        <th
                          key={i}
                          className="text-left px-4 py-2.5 font-semibold text-xs uppercase tracking-wider"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s, i) => (
                      <tr key={s._id} style={{ borderTop: i === 0 ? 'none' : '1px solid var(--bg-border)' }}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0"
                              style={{
                                background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))',
                                color: 'var(--text-on-accent)',
                              }}
                            >
                              {s.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}
                            </div>
                            <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{s.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs" style={{ color: 'var(--accent)' }}>
                          {s.studentId}
                        </td>
                        <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>{s.email}</td>
                        <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>{s.branch || '—'}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => removeStudent(s._id)}
                            className="p-1.5 rounded-md"
                            style={{ color: 'var(--danger)' }}
                            title="Remove from batch"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'attendance' && (
        <div className="space-y-5">
          <div className="card p-5">
            <h2 className="font-display font-bold text-lg mb-4" style={{ color: 'var(--text-primary)' }}>
              Mark attendance
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
              <div>
                <label className="label">Date</label>
                <input
                  type="date"
                  className="input"
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Subject (optional)</label>
                <input
                  className="input"
                  value={attendanceSubject}
                  onChange={(e) => setAttendanceSubject(e.target.value)}
                  placeholder={batch.subject || 'General'}
                />
              </div>
              <div className="flex items-end gap-2">
                <button onClick={() => toggleAllAttendance('present')} className="btn btn-secondary flex-1 text-xs px-2">
                  All present
                </button>
                <button onClick={() => toggleAllAttendance('absent')} className="btn btn-secondary flex-1 text-xs px-2">
                  All absent
                </button>
              </div>
            </div>

            {students.length === 0 ? (
              <EmptyState icon={<Users size={28} />} title="No students in this batch" description="Add students first to mark attendance." />
            ) : (
              <>
                <div className="flex items-center justify-between text-xs mb-3 px-1" style={{ color: 'var(--text-muted)' }}>
                  <span>{students.length} students</span>
                  <span><strong style={{ color: 'var(--success)' }}>{present} P</strong> · <strong style={{ color: 'var(--danger)' }}>{absent} A</strong></span>
                </div>
                <div className="space-y-1 max-h-96 overflow-y-auto">
                  {students.map((s) => {
                    const status = attendanceMarks[s._id];
                    return (
                      <div
                        key={s._id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 p-3 rounded-xl"
                        style={{ background: 'var(--bg-primary)', border: '1px solid var(--bg-border)' }}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0"
                            style={{
                              background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))',
                              color: 'var(--text-on-accent)',
                            }}
                          >
                            {s.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                              {s.name}
                            </div>
                            <div className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
                              {s.studentId}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 self-stretch sm:self-auto">
                          <button
                            onClick={() => setAttendanceMarks({ ...attendanceMarks, [s._id]: 'present' })}
                            className="flex-1 sm:flex-none px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold"
                            style={{
                              background: status === 'present' ? 'var(--success)' : 'var(--bg-surface)',
                              color: status === 'present' ? '#fff' : 'var(--text-muted)',
                              border: '1px solid var(--bg-border)',
                            }}
                          >
                            Present
                          </button>
                          <button
                            onClick={() => setAttendanceMarks({ ...attendanceMarks, [s._id]: 'absent' })}
                            className="flex-1 sm:flex-none px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold"
                            style={{
                              background: status === 'absent' ? 'var(--danger)' : 'var(--bg-surface)',
                              color: status === 'absent' ? '#fff' : 'var(--text-muted)',
                              border: '1px solid var(--bg-border)',
                            }}
                          >
                            Absent
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-end pt-4">
                  <button onClick={saveAttendance} disabled={savingAttendance} className="btn btn-primary">
                    {savingAttendance ? 'Saving…' : `Save attendance for ${students.length} students`}
                  </button>
                </div>
              </>
            )}
          </div>

          {attendanceHistory.length > 0 && (
            <div className="card p-5">
              <h2 className="font-display font-bold text-lg mb-4" style={{ color: 'var(--text-primary)' }}>
                Attendance history
              </h2>
              <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {attendanceHistory.length} records across {students.length} students.
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'tasks' && (
        <div className="card p-5">
          <EmptyState
            icon={<CheckSquare size={28} />}
            title="Assign tasks to this batch"
            description={`Click "Assign task" above to push the same task to all ${students.length} student${students.length !== 1 ? 's' : ''} in this batch at once. Each student gets a copy in their own task list.`}
            action={
              <button onClick={() => setTaskOpen(true)} className="btn btn-primary">
                <Plus size={16} /> Assign task
              </button>
            }
          />
        </div>
      )}

      {/* Add student modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add student to batch">
        <div className="space-y-3">
          <div>
            <label className="label">Student email or college ID</label>
            <input
              className="input"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="student@campus.edu  or  CS-2024-0001"
              autoFocus
            />
            <p className="text-[11px] mt-1.5" style={{ color: 'var(--text-muted)' }}>
              Student must already have an account. They sign up at /signup.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button className="btn btn-secondary" onClick={() => setAddOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={addStudent}>Add student</button>
          </div>
        </div>
      </Modal>

      {/* Assign task modal */}
      <Modal open={taskOpen} onClose={() => setTaskOpen(false)} title="Assign task to entire batch" size="lg">
        <div className="space-y-3">
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            This will create a copy of the task for <strong style={{ color: 'var(--accent)' }}>{students.length}</strong> student{students.length !== 1 ? 's' : ''} in this batch.
          </p>
          <div>
            <label className="label">Title</label>
            <input className="input" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Subject</label>
              <input
                className="input"
                value={taskForm.subject}
                onChange={(e) => setTaskForm({ ...taskForm, subject: e.target.value })}
                placeholder={batch.subject || 'General'}
              />
            </div>
            <div>
              <label className="label">Due date</label>
              <input
                type="date"
                className="input"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label">Description (optional)</label>
            <textarea
              className="input"
              rows={3}
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Priority</label>
            <select
              className="input"
              value={taskForm.priority}
              onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as any })}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button className="btn btn-secondary" onClick={() => setTaskOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={assignTask}>Assign to batch</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}