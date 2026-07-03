'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  DragStartEvent,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
} from '@dnd-kit/core';
import { Plus, Filter, X, Paperclip, Upload, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Modal } from '@/components/Modal';
import { Skeleton } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';

interface Task {
  _id: string;
  title: string;
  subject?: string;
  description?: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'inprogress' | 'done';
  attachments?: { url: string; name: string; size?: number }[];
  assignedToBatch?: string | null;
  batchName?: string | null;
  createdBy?: string;
  recipientCount?: number;
}

interface AttachedFile {
  url: string;
  name: string;
  size?: number;
}

const COLUMNS: { id: Task['status']; label: string; accent: string }[] = [
  { id: 'todo', label: 'To Do', accent: '#f59e0b' },
  { id: 'inprogress', label: 'In Progress', accent: '#3b82f6' },
  { id: 'done', label: 'Completed', accent: '#10b981' },
];

const priorityColor = (p: string) =>
  p === 'high' ? '#ef4444' : p === 'medium' ? '#f59e0b' : '#94a3b8';

function formatBytes(b: number) {
  if (!b) return '';
  if (b < 1024) return `${b}B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)}KB`;
  return `${(b / (1024 * 1024)).toFixed(1)}MB`;
}

function TaskCard({
  task,
  onEdit,
  isAssigned,
}: {
  task: Task;
  onEdit: (t: Task) => void;
  isAssigned?: boolean;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: task._id });
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onDoubleClick={() => onEdit(task)}
      className={cn(
        'card p-3 cursor-grab active:cursor-grabbing transition-all',
        isDragging && 'opacity-40'
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4
          className="font-display font-semibold text-sm leading-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {task.title}
        </h4>
      </div>
      <div className="flex items-center gap-2 flex-wrap text-xs mb-2">
        {task.subject && (
          <span
            className="px-1.5 py-0.5 rounded font-medium"
            style={{
              background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
              color: 'var(--accent)',
            }}
          >
            {task.subject}
          </span>
        )}
        {task.dueDate && (
          <span style={{ color: 'var(--text-muted)' }}>
            Due {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
      </div>
      {isAssigned && (
        <div
          className="text-[10px] mt-1 px-1.5 py-0.5 rounded inline-block"
          style={{
            background: 'color-mix(in srgb, #8b5cf6 18%, transparent)',
            color: '#8b5cf6',
          }}
        >
          Assigned to batch{task.batchName ? ` · ${task.batchName}` : ''}
          {task.recipientCount ? ` (${task.recipientCount})` : ''}
        </div>
      )}
      <div className="flex items-center justify-between mt-2 pt-2 text-xs" style={{ borderTop: '1px solid var(--bg-border)' }}>
        {task.attachments && task.attachments.length > 0 ? (
          <span
            className="flex items-center gap-1"
            style={{ color: 'var(--text-muted)' }}
          >
            <Paperclip size={11} /> {task.attachments.length}
          </span>
        ) : (
          <span />
        )}
        <span
          className="badge"
          style={{
            background: `color-mix(in srgb, ${priorityColor(task.priority)} 18%, transparent)`,
            color: priorityColor(task.priority),
          }}
        >
          {task.priority}
        </span>
      </div>
    </div>
  );
}

function Column({
  id,
  label,
  accent,
  tasks,
  onEdit,
}: {
  id: string;
  label: string;
  accent: string;
  tasks: Task[];
  onEdit: (t: Task) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-2 mb-3 px-1">
        <span className="w-2.5 h-2.5 rounded-full" style={{ background: accent }} />
        <h3 className="font-display font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
          {label}
        </h3>
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ background: 'var(--bg-surface)', color: 'var(--text-muted)' }}
        >
          {tasks.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 rounded-2xl p-3 space-y-2 min-h-[200px] transition-colors',
          isOver && 'ring-2 ring-[var(--accent)]'
        )}
        style={{
          background: isOver
            ? 'color-mix(in srgb, var(--accent) 10%, transparent)'
            : 'var(--bg-primary)',
          border: '1px dashed var(--bg-border)',
        }}
      >
        {tasks.length === 0 ? (
          <div className="text-center text-xs py-8" style={{ color: 'var(--text-muted)' }}>
            Drop tasks here
          </div>
        ) : (
          tasks.map((t) => <TaskCard key={t._id} task={t} onEdit={onEdit} />)
        )}
      </div>
    </div>
  );
}

interface FormState {
  title: string;
  subject: string;
  description: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'inprogress' | 'done';
}

const emptyForm: FormState = {
  title: '',
  subject: '',
  description: '',
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  priority: 'medium',
  status: 'todo',
};

export default function TasksPage() {
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [assignedTasks, setAssignedTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [attachments, setAttachments] = useState<AttachedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [filterPriority, setFilterPriority] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'mine' | 'assigned'>('mine');

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/tasks');
      setTasks(data.tasks || []);
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    } finally {
      setLoading(false);
    }
  }

  async function loadAssigned() {
    try {
      const { data } = await api.get('/tasks', { params: { scope: 'batch' } });
      setAssignedTasks(data.tasks || []);
    } catch {
      setAssignedTasks([]);
    }
  }

  useEffect(() => {
    load();
    loadAssigned();
  }, []);

  const filteredTasks = tasks.filter(
    (t) =>
      (filterPriority === 'all' || t.priority === filterPriority) &&
      (filterSubject === 'all' || t.subject === filterSubject)
  );

  const subjects = Array.from(new Set(tasks.map((t) => t.subject).filter(Boolean)));

  // Group assigned tasks by batch for the "Tasks I assigned" view
  const groupedAssigned = useMemo(() => {
    const groups = new Map<string, { batchName: string; items: Task[] }>();
    for (const t of assignedTasks) {
      const key = t.assignedToBatch || 'unknown';
      const name = t.batchName || 'Unknown batch';
      if (!groups.has(key)) groups.set(key, { batchName: name, items: [] });
      groups.get(key)!.items.push(t);
    }
    return Array.from(groups.entries());
  }, [assignedTasks]);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setAttachments([]);
    setModalOpen(true);
  }
  function openEdit(t: Task) {
    setEditing(t);
    setForm({
      title: t.title,
      subject: t.subject || '',
      description: t.description || '',
      dueDate: new Date(t.dueDate).toISOString().slice(0, 10),
      priority: t.priority,
      status: t.status,
    });
    setAttachments(t.attachments || []);
    setModalOpen(true);
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast('File too large (max 10MB)', 'error');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post('/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAttachments((prev) => [...prev, data.file]);
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function removeAttachment(idx: number) {
    setAttachments((prev) => prev.filter((_, i) => i !== idx));
  }

  async function save() {
    if (!form.title) return toast('Title is required', 'error');
    const payload = { ...form, attachments };
    try {
      if (editing) {
        await api.put(`/tasks/${editing._id}`, payload);
        toast('Task updated', 'success');
      } else {
        await api.post('/tasks', payload);
        toast('Task created', 'success');
      }
      setModalOpen(false);
      load();
      loadAssigned();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  async function remove() {
    if (!editing) return;
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${editing._id}`);
      toast('Task deleted', 'success');
      setModalOpen(false);
      load();
      loadAssigned();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  function handleDragStart(e: DragStartEvent) {
    setActiveId(e.active.id as string);
  }

  async function handleDragEnd(e: DragEndEvent) {
    setActiveId(null);
    if (!e.over) return;
    const taskId = e.active.id as string;
    const newStatus = e.over.id as Task['status'];
    const task = tasks.find((t) => t._id === taskId);
    if (!task || task.status === newStatus) return;
    setTasks((prev) => prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t)));
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      toast(`Moved to ${COLUMNS.find((c) => c.id === newStatus)?.label}`, 'success');
    } catch (err) {
      toast(getErrorMessage(err), 'error');
      load();
    }
  }

  const activeTask = activeId ? tasks.find((t) => t._id === activeId) : null;
  const hasBatches = groupedAssigned.length > 0;

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Tasks"
        description="Drag and drop to update status. Double-click to edit."
        action={
          <button onClick={openAdd} className="btn btn-primary">
            <Plus size={16} /> New Task
          </button>
        }
      />

      {/* Tabs */}
      <div
        className="flex gap-1 mb-5 border-b"
        style={{ borderColor: 'var(--bg-border)' }}
      >
        <button
          onClick={() => setActiveTab('mine')}
          className="px-4 py-2.5 text-sm font-medium"
          style={{
            color: activeTab === 'mine' ? 'var(--accent)' : 'var(--text-muted)',
            borderBottom:
              activeTab === 'mine' ? '2px solid var(--accent)' : '2px solid transparent',
            marginBottom: '-1px',
          }}
        >
          My tasks ({tasks.length})
        </button>
        <button
          onClick={() => setActiveTab('assigned')}
          className="px-4 py-2.5 text-sm font-medium"
          style={{
            color: activeTab === 'assigned' ? 'var(--accent)' : 'var(--text-muted)',
            borderBottom:
              activeTab === 'assigned' ? '2px solid var(--accent)' : '2px solid transparent',
            marginBottom: '-1px',
          }}
        >
          Tasks I assigned ({assignedTasks.length})
        </button>
      </div>

      {/* MY TASKS TAB */}
      {activeTab === 'mine' && (
        <>
          <div className="card p-3 mb-5 flex flex-wrap items-center gap-2">
            <Filter size={14} style={{ color: 'var(--text-muted)' }} />
            <select
              className="input py-1.5 px-2 w-auto text-sm"
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value as any)}
            >
              <option value="all">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select
              className="input py-1.5 px-2 w-auto text-sm"
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
            >
              <option value="all">All subjects</option>
              {subjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {(filterPriority !== 'all' || filterSubject !== 'all') && (
              <button
                onClick={() => {
                  setFilterPriority('all');
                  setFilterSubject('all');
                }}
                className="text-xs flex items-center gap-1 px-2 py-1"
                style={{ color: 'var(--text-muted)' }}
              >
                <X size={12} /> Clear
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid lg:grid-cols-3 gap-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-96" />
              ))}
            </div>
          ) : tasks.length === 0 ? (
            <div className="card p-8">
              <EmptyState
                title="No tasks yet"
                description="Create your first task to start tracking assignments."
                action={
                  <button onClick={openAdd} className="btn btn-primary">
                    <Plus size={16} /> Create Task
                  </button>
                }
              />
            </div>
          ) : (
            <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
              <div className="grid lg:grid-cols-3 gap-5">
                {COLUMNS.map((col) => (
                  <Column
                    key={col.id}
                    id={col.id}
                    label={col.label}
                    accent={col.accent}
                    tasks={filteredTasks.filter((t) => t.status === col.id)}
                    onEdit={openEdit}
                  />
                ))}
              </div>
              <DragOverlay>
                {activeTask ? (
                  <TaskCard task={activeTask} onEdit={() => {}} />
                ) : null}
              </DragOverlay>
            </DndContext>
          )}
        </>
      )}

      {/* ASSIGNED TAB */}
      {activeTab === 'assigned' && (
        <>
          {!hasBatches ? (
            <div className="card p-8">
              <EmptyState
                title="No batch tasks yet"
                description="When you assign a task to a batch from the Batches page, you'll see them here — with subject, due date and recipient count."
              />
            </div>
          ) : (
            <div className="space-y-5">
              {groupedAssigned.map(([batchId, group]) => (
                <div key={batchId} className="card p-4 md:p-5">
                  <div className="flex items-center justify-between mb-3 gap-3">
                    <h3
                      className="font-display font-bold text-lg"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {group.batchName}
                    </h3>
                    <span
                      className="text-xs px-2 py-1 rounded-full font-medium"
                      style={{
                        background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
                        color: 'var(--accent)',
                      }}
                    >
                      {group.items.length} task{group.items.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {group.items.map((t) => (
                      <div
                        key={t._id}
                        className="flex items-start justify-between gap-3 p-3 rounded-lg"
                        style={{ background: 'var(--bg-primary)' }}
                      >
                        <div className="flex-1 min-w-0">
                          <div
                            className="font-medium text-sm"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {t.title}
                          </div>
                          <div
                            className="text-xs mt-0.5 flex items-center gap-2 flex-wrap"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {t.subject && <span>{t.subject}</span>}
                            {t.subject && t.dueDate && <span>·</span>}
                            {t.dueDate && (
                              <span>Due {new Date(t.dueDate).toLocaleDateString()}</span>
                            )}
                            {t.recipientCount && (
                              <>
                                <span>·</span>
                                <span>{t.recipientCount} students</span>
                              </>
                            )}
                            {t.attachments && t.attachments.length > 0 && (
                              <>
                                <span>·</span>
                                <span className="flex items-center gap-1">
                                  <Paperclip size={11} /> {t.attachments.length}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <span
                          className="badge text-[10px] shrink-0"
                          style={{
                            background: `color-mix(in srgb, ${priorityColor(
                              t.priority
                            )} 18%, transparent)`,
                            color: priorityColor(t.priority),
                          }}
                        >
                          {t.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit task' : 'New task'}
      >
        <div className="space-y-3">
          <div>
            <label className="label">Title</label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Subject</label>
            <input
              className="input"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              className="input"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Due date</label>
              <input
                type="date"
                className="input"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Priority</label>
              <select
                className="input"
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value as any })
                }
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Status</label>
            <select
              className="input"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as any })
              }
            >
              <option value="todo">To Do</option>
              <option value="inprogress">In Progress</option>
              <option value="done">Completed</option>
            </select>
          </div>

          {/* File upload */}
          <div>
            <label className="label">Attachments</label>
            <label
              className="flex items-center justify-center gap-2 p-4 rounded-lg cursor-pointer transition-colors"
              style={{
                background: 'var(--bg-primary)',
                border: '1px dashed var(--bg-border)',
              }}
            >
              <input
                type="file"
                className="hidden"
                onChange={handleFile}
                disabled={uploading}
              />
              {uploading ? (
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Uploading…
                </span>
              ) : (
                <>
                  <Upload size={16} style={{ color: 'var(--accent)' }} />
                  <span className="text-sm">Click to attach a file (max 10MB)</span>
                </>
              )}
            </label>
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {attachments.map((a, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 px-2 py-1 rounded-md text-xs"
                    style={{ background: 'var(--bg-surface)' }}
                  >
                    <Paperclip size={12} />
                    <span style={{ color: 'var(--text-primary)' }}>{a.name}</span>
                    {a.size && (
                      <span style={{ color: 'var(--text-muted)' }}>
                        {formatBytes(a.size)}
                      </span>
                    )}
                    <button
                      onClick={() => removeAttachment(i)}
                      style={{ color: 'var(--danger)' }}
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-between gap-2 pt-3">
            {editing ? (
              <button className="btn btn-danger" onClick={remove}>
                <X size={14} /> Delete
              </button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <button
                className="btn btn-secondary"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button className="btn btn-primary" onClick={save}>
                {editing ? 'Save' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
