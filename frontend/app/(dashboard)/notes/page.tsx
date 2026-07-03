'use client';

import React, { useEffect, useState, useMemo } from 'react';
import {
  Plus,
  Pin,
  Search,
  Trash2,
  Edit3,
  ArrowLeft,
  Upload,
  Paperclip,
  X,
  FileText,
} from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Modal } from '@/components/Modal';
import { RichTextEditor } from '@/components/RichTextEditor';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';
import { formatRelative, cn } from '@/lib/utils';
import type { Note } from '@/lib/types';

interface AttachedFile {
  url: string;
  name: string;
  size?: number;
  mime?: string;
}

interface FormState {
  title: string;
  content: string;
  subject: string;
  isPinned: boolean;
  attachments: AttachedFile[];
}

const empty: FormState = {
  title: '',
  content: '',
  subject: '',
  isPinned: false,
  attachments: [],
};

function formatBytes(b?: number) {
  if (!b) return '';
  if (b < 1024) return `${b}B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)}KB`;
  return `${(b / (1024 * 1024)).toFixed(1)}MB`;
}

export default function NotesPage() {
  const { toast } = useToast();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [active, setActive] = useState<Note | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [uploading, setUploading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/notes');
      setNotes(data.notes || []);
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
    return notes.filter(
      (n) =>
        !search ||
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.subject?.toLowerCase().includes(search.toLowerCase()) ||
        n.content.toLowerCase().includes(search.toLowerCase())
    );
  }, [notes, search]);

  function openNew() {
    setActive(null);
    setForm(empty);
    setModalOpen(true);
  }
  function openEdit(n: Note) {
    setActive(n);
    setForm({
      title: n.title,
      content: n.content,
      subject: n.subject || '',
      isPinned: n.isPinned,
      attachments: (n as any).attachments || [],
    });
    setModalOpen(true);
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploaded: AttachedFile[] = [];
      for (const f of files) {
        if (f.size > 10 * 1024 * 1024) {
          toast(`${f.name} skipped: max 10MB`, 'error');
          continue;
        }
        const fd = new FormData();
        fd.append('file', f);
        const { data } = await api.post('/upload', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        uploaded.push(data.file);
      }
      setForm((prev) => ({ ...prev, attachments: [...prev.attachments, ...uploaded] }));
      if (uploaded.length) toast(`${uploaded.length} file(s) uploaded`, 'success');
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function removeAttachment(idx: number) {
    setForm((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== idx),
    }));
  }

  async function save() {
    if (!form.title) return toast('Title is required', 'error');
    try {
      if (active) {
        await api.put(`/notes/${active._id}`, form);
        toast('Note updated', 'success');
      } else {
        await api.post('/notes', form);
        toast('Note created', 'success');
      }
      setModalOpen(false);
      load();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  async function remove(n: Note) {
    if (!confirm('Delete this note?')) return;
    try {
      await api.delete(`/notes/${n._id}`);
      toast('Note deleted', 'success');
      if (active?._id === n._id) setActive(null);
      load();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  async function togglePin(n: Note) {
    try {
      await api.put(`/notes/${n._id}`, { isPinned: !n.isPinned });
      load();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  const activeNote = active
    ? notes.find((n) => n._id === active._id) || null
    : null;
  const activeAttachments: AttachedFile[] = (activeNote as any)?.attachments || [];

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Notes"
        description="Your personal knowledge base — searchable, pinnable, with attachments."
        action={
          <button onClick={openNew} className="btn btn-primary">
            <Plus size={16} /> New Note
          </button>
        }
      />

      {activeNote ? (
        <div className="space-y-4 animate-fade-in">
          <button onClick={() => setActive(null)} className="btn btn-ghost text-sm">
            <ArrowLeft size={14} /> Back to notes
          </button>
          <div className="card p-6">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <h1
                  className="font-display font-extrabold text-2xl md:text-3xl"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {activeNote.title}
                </h1>
                <div
                  className="flex items-center gap-3 mt-2 text-xs flex-wrap"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {activeNote.subject && (
                    <span className="badge badge-accent">{activeNote.subject}</span>
                  )}
                  <span>{formatRelative(activeNote.createdAt)}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => togglePin(activeNote)}
                  className="btn btn-ghost p-2"
                  title={activeNote.isPinned ? 'Unpin' : 'Pin'}
                >
                  <Pin
                    size={16}
                    fill={activeNote.isPinned ? 'var(--accent)' : 'none'}
                  />
                </button>
                <button onClick={() => openEdit(activeNote)} className="btn btn-ghost p-2">
                  <Edit3 size={16} />
                </button>
                <button
                  onClick={() => remove(activeNote)}
                  className="btn btn-ghost p-2"
                  style={{ color: 'var(--danger)' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div
              className="ProseMirror"
              style={{ color: 'var(--text-primary)' }}
              dangerouslySetInnerHTML={{ __html: activeNote.content }}
            />

            {activeAttachments.length > 0 && (
              <div
                className="mt-5 pt-5"
                style={{ borderTop: '1px solid var(--bg-border)' }}
              >
                <div
                  className="text-xs font-semibold uppercase tracking-wide mb-3"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Attachments
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeAttachments.map((a, i) => (
                    <a
                      key={i}
                      href={a.url}
                      target="_blank"
                      rel="noreferrer"
                      download
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors"
                      style={{
                        background: 'var(--bg-primary)',
                        border: '1px solid var(--bg-border)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <FileText size={14} style={{ color: 'var(--accent)' }} />
                      <span className="truncate max-w-[180px]">{a.name}</span>
                      {a.size && (
                        <span
                          className="text-xs"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {formatBytes(a.size)}
                        </span>
                      )}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="card p-3 mb-5 relative">
            <Search
              size={16}
              className="absolute left-6 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              className="input pl-10"
              placeholder="Search notes by title, subject or content…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-44" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="card p-8">
              <EmptyState
                title="No notes yet"
                description="Capture your study insights — they'll be searchable and pinned for quick access."
                action={
                  <button onClick={openNew} className="btn btn-primary">
                    <Plus size={16} /> Create Note
                  </button>
                }
              />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((n) => {
                const att: AttachedFile[] = (n as any).attachments || [];
                return (
                  <div
                    key={n._id}
                    className={cn('card card-hover p-4 cursor-pointer relative')}
                    onClick={() => setActive(n)}
                    style={{
                      borderColor: n.isPinned ? 'var(--accent)' : 'var(--bg-border)',
                    }}
                  >
                    {n.isPinned && (
                      <Pin
                        size={14}
                        style={{ color: 'var(--accent)' }}
                        className="absolute top-3 right-3"
                        fill="var(--accent)"
                      />
                    )}
                    <h3
                      className="font-display font-bold text-base mb-1 pr-6 truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {n.title}
                    </h3>
                    {n.subject && (
                      <span className="badge badge-accent text-[10px] mb-2 inline-block">
                        {n.subject}
                      </span>
                    )}
                    <div
                      className="text-xs line-clamp-3"
                      style={{ color: 'var(--text-muted)' }}
                      dangerouslySetInnerHTML={{
                        __html: n.content.replace(/<[^>]+>/g, ' ').slice(0, 200),
                      }}
                    />
                    {att.length > 0 && (
                      <div
                        className="flex items-center gap-1 mt-2 text-xs"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <Paperclip size={11} /> {att.length} attachment
                        {att.length === 1 ? '' : 's'}
                      </div>
                    )}
                    <div
                      className="flex items-center justify-between mt-3 pt-3 text-xs"
                      style={{
                        borderTop: '1px solid var(--bg-border)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      <span>{formatRelative(n.createdAt)}</span>
                      <span className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePin(n);
                          }}
                          className="hover:opacity-100 opacity-60"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <Pin size={12} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            remove(n);
                          }}
                          className="hover:opacity-100 opacity-60"
                          style={{ color: 'var(--danger)' }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={active ? 'Edit note' : 'New note'}
        size="lg"
      >
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          </div>
          <div>
            <label className="label">Content</label>
            <RichTextEditor
              value={form.content}
              onChange={(v) => setForm({ ...form, content: v })}
              placeholder="Start writing…"
            />
          </div>

          {/* Attachments */}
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
                multiple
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
                  <span className="text-sm">Click to attach files (max 10MB each)</span>
                </>
              )}
            </label>
            {form.attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.attachments.map((a, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 px-2 py-1 rounded-md text-xs"
                    style={{ background: 'var(--bg-surface)' }}
                  >
                    <FileText size={12} style={{ color: 'var(--accent)' }} />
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

          <label
            className="flex items-center gap-2 text-sm cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <input
              type="checkbox"
              checked={form.isPinned}
              onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
              className="w-4 h-4 rounded accent-[var(--accent)]"
            />
            Pin to top
          </label>
          <div className="flex justify-end gap-2 pt-3">
            <button
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button className="btn btn-primary" onClick={save}>
              {active ? 'Save' : 'Create'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
