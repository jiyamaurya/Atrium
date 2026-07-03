'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Users, Trash2, ArrowRight, GraduationCap } from 'lucide-react';
import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';
import { Modal } from '@/components/Modal';
import { Skeleton } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';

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

interface FormState {
  enrollmentYear: string;
  branch: string;
  branchName: string;
  section: string;
  subject: string;
}

const empty: FormState = {
  enrollmentYear: String(new Date().getFullYear()),
  branch: '',
  branchName: '',
  section: 'A',
  subject: '',
};

export default function BatchesPage() {
  const { toast } = useToast();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(empty);
  const [showAll, setShowAll] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get(`/batches${showAll ? '?all=true' : ''}`);
      setBatches(data.batches || []);
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [showAll]);

  async function create() {
    if (!form.enrollmentYear || !form.branch || !form.section)
      return toast('Year, branch and section are required', 'error');
    try {
      const { data } = await api.post('/batches', form);
      toast(`Batch "${data.batch.name}" created`, 'success');
      setModalOpen(false);
      setForm(empty);
      load();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  async function remove(id: string, name: string) {
    if (!confirm(`Delete batch ${name}? Students will not be deleted.`)) return;
    try {
      await api.delete(`/batches/${id}`);
      toast('Batch deleted', 'success');
      load();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Batches"
        description="Each faculty member incharges one or more batches. A batch holds students and lets you post tasks, attendance and notices to the whole class at once."
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAll((v) => !v)}
              className="btn btn-secondary text-xs"
            >
              {showAll ? 'Show mine' : 'Show all'}
            </button>
            <button onClick={() => setModalOpen(true)} className="btn btn-primary">
              <Plus size={16} /> New batch
            </button>
          </div>
        }
      />

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44" />)}
        </div>
      ) : batches.length === 0 ? (
        <div className="card p-8">
          <EmptyState
            icon={<GraduationCap size={28} />}
            title="No batches yet"
            description="Create your first batch — name it after enrollment year, branch code and section. Students can then be added to it from the batch detail page."
            action={
              <button onClick={() => setModalOpen(true)} className="btn btn-primary">
                <Plus size={16} /> Create batch
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {batches.map((b) => (
            <div key={b._id} className="card card-hover p-5 relative group">
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center font-display font-bold text-lg"
                  style={{
                    background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
                    color: 'var(--accent)',
                  }}
                >
                  {b.name.slice(-2)}
                </div>
                <button
                  onClick={() => remove(b._id, b.name)}
                  className="p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ color: 'var(--danger)' }}
                  title="Delete batch"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <h3 className="font-display font-bold text-xl mb-1" style={{ color: 'var(--text-primary)' }}>
                {b.name}
              </h3>
              <div className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
                {b.branchName || b.branch}
                {b.subject && ` • ${b.subject}`}
              </div>
              <div className="flex items-center gap-4 text-sm mb-4" style={{ color: 'var(--text-primary)' }}>
                <span className="flex items-center gap-1.5">
                  <Users size={14} style={{ color: 'var(--accent)' }} />
                  {b.studentIds?.length || 0} students
                </span>
              </div>
              <Link
                href={`/batches/${b._id}`}
                className="btn btn-secondary w-full justify-center"
              >
                Open batch <ArrowRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create new batch">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Enrollment year</label>
              <input
                type="number"
                min="2000"
                max="2099"
                className="input"
                value={form.enrollmentYear}
                onChange={(e) => setForm({ ...form, enrollmentYear: e.target.value })}
                placeholder="2024"
              />
            </div>
            <div>
              <label className="label">Section</label>
              <input
                className="input"
                value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value.toUpperCase() })}
                placeholder="A"
                maxLength={2}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Branch code</label>
              <input
                className="input"
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value.toUpperCase() })}
                placeholder="CS"
                maxLength={4}
              />
            </div>
            <div>
              <label className="label">Full branch name (optional)</label>
              <input
                className="input"
                value={form.branchName}
                onChange={(e) => setForm({ ...form, branchName: e.target.value })}
                placeholder="Computer Science"
              />
            </div>
          </div>
          <div>
            <label className="label">Primary subject (optional)</label>
            <input
              className="input"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Data Structures"
            />
            <p className="text-[11px] mt-1.5" style={{ color: 'var(--text-muted)' }}>
              Batch name auto-builds as <code style={{ color: 'var(--accent)' }}>{form.branch || 'XX'}-{form.enrollmentYear}-{form.section || 'X'}</code>
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={create}>Create batch</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}