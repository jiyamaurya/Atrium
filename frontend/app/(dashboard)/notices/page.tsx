'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Plus, Megaphone, Search, Trash2, FileText, Calendar, User as UserIcon } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Modal } from '@/components/Modal';
import { Skeleton } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';
import { formatRelative, formatDate, cn } from '@/lib/utils';
import type { Notice } from '@/lib/types';

interface FormState {
  title: string;
  content: string;
  category: 'Exam' | 'Event' | 'General';
  fileUrl: string;
}

const empty: FormState = { title: '', content: '', category: 'General', fileUrl: '' };

const categoryStyle = (c: string) => {
  if (c === 'Exam') return { bg: 'color-mix(in srgb, var(--danger) 18%, transparent)', fg: 'var(--danger)' };
  if (c === 'Event') return { bg: 'color-mix(in srgb, var(--accent) 18%, transparent)', fg: 'var(--accent)' };
  return { bg: 'color-mix(in srgb, var(--text-muted) 18%, transparent)', fg: 'var(--text-muted)' };
};

export default function NoticesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const { toast } = useToast();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'Exam' | 'Event' | 'General'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(empty);
  const [selected, setSelected] = useState<Notice | null>(null);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/notices');
      setNotices(data.notices || []);
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return notices.filter(
      (n) =>
        (filter === 'all' || n.category === filter) &&
        (!search || n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase())),
    );
  }, [notices, search, filter]);

  async function publish() {
    if (!form.title || !form.content) return toast('Title and content are required', 'error');
    try {
      await api.post('/notices', form);
      toast('Notice published', 'success');
      setModalOpen(false);
      setForm(empty);
      load();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this notice?')) return;
    try {
      await api.delete(`/notices/${id}`);
      toast('Notice deleted', 'success');
      if (selected?._id === id) setSelected(null);
      load();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Notices"
        description="Official announcements, events and exam updates."
        action={isAdmin && <button onClick={() => setModalOpen(true)} className="btn btn-primary"><Plus size={16} /> Post notice</button>}
      />

      <div className="card p-3 mb-5 flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            className="input pl-10"
            placeholder="Search notices…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'Exam', 'Event', 'General'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn('px-3 py-2 rounded-lg text-sm font-semibold transition-colors')}
              style={{
                background: filter === f ? 'var(--accent)' : 'var(--bg-surface)',
                color: filter === f ? 'var(--text-on-accent)' : 'var(--text-muted)',
                border: '1px solid var(--bg-border)',
              }}
            >
              {f === 'all' ? 'All' : f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-8">
          <EmptyState
            icon={<Megaphone size={28} />}
            title="No notices yet"
            description={search ? 'Try a different search term.' : 'Check back later for updates.'}
          />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((n) => {
            const style = categoryStyle(n.category);
            return (
              <div
                key={n._id}
                onClick={() => setSelected(n)}
                className="card card-hover p-5 flex flex-col gap-3 relative cursor-pointer"
              >
                <div className="absolute top-3 right-3 w-2 h-2 rounded-full" style={{ background: 'var(--accent)' }} />
                <div className="flex items-center justify-between">
                  <span className="badge" style={{ background: style.bg, color: style.fg }}>
                    {n.category}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {formatRelative(n.createdAt)}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg leading-tight" style={{ color: 'var(--text-primary)' }}>
                  {n.title}
                </h3>
                <p className="text-sm line-clamp-3" style={{ color: 'var(--text-muted)' }}>
                  {n.content}
                </p>
                <div className="flex items-center justify-between mt-auto pt-3" style={{ borderTop: '1px solid var(--bg-border)' }}>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>By {n.adminName}</span>
                  {n.fileUrl && (
                    <span className="text-xs flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                      <FileText size={11} /> Attachment
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Notice detail modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.category || 'Notice'}
        size="lg"
      >
        {selected && (
          <div className="space-y-4">
            <h2 className="font-display font-bold text-2xl leading-tight" style={{ color: 'var(--text-primary)' }}>
              {selected.title}
            </h2>
            <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="flex items-center gap-1.5">
                <UserIcon size={12} /> {selected.adminName}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar size={12} /> {formatDate(selected.createdAt)}
              </span>
              <span
                className="badge"
                style={{
                  background: categoryStyle(selected.category).bg,
                  color: categoryStyle(selected.category).fg,
                }}
              >
                {selected.category}
              </span>
            </div>
            <div
              className="p-4 rounded-xl whitespace-pre-wrap text-sm leading-relaxed"
              style={{ background: 'var(--bg-primary)', border: '1px solid var(--bg-border)', color: 'var(--text-primary)' }}
            >
              {selected.content}
            </div>
            {selected.fileUrl && (
              <a
                href={selected.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary inline-flex"
              >
                <FileText size={14} /> Open attachment
              </a>
            )}
            {isAdmin && (
              <div className="flex justify-end pt-2">
                <button
                  onClick={() => remove(selected._id)}
                  className="btn btn-danger"
                >
                  <Trash2 size={14} /> Delete notice
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Post notice modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Post a new notice">
        <div className="space-y-3">
          <div>
            <label className="label">Title</label>
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as any })}>
              <option value="General">General</option>
              <option value="Exam">Exam</option>
              <option value="Event">Event</option>
            </select>
          </div>
          <div>
            <label className="label">Content</label>
            <textarea
              className="input"
              rows={6}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Attachment URL (optional)</label>
            <input className="input" value={form.fileUrl} onChange={(e) => setForm({ ...form, fileUrl: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={publish}>Publish notice</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}