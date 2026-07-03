'use client';

import React, { useState, useEffect } from 'react';
import { Camera, Save, Lock, Trash2, Mail, Phone, Hash, GraduationCap } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';

export default function ProfilePage() {
  const { user, setUser, refresh, logout } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: user?.name || '',
    studentId: user?.studentId || '',
    branch: user?.branch || '',
    year: user?.year || '',
    phone: user?.phone || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [savingPwd, setSavingPwd] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  useEffect(() => {
  async function loadData() {
    try {
      const { data: taskData } = await api.get('/tasks');
      setTasks(taskData.tasks);

      const { data: noteData } = await api.get('/notes');
      setNotes(noteData.notes);
    } catch (err) {
      console.log(err);
    }
  }

  loadData();
}, []);

if (!user) return null;

  if (!user) return null;
  useEffect(() => {
  async function loadTasks() {
    try {
      const { data } = await api.get('/tasks');
      setTasks(data.tasks);
    } catch (err) {
      console.log(err);
    }
  }

  loadTasks();
}, []);

  async function saveProfile() {
    setSavingProfile(true);
    try {
      const { data } = await api.put('/profile', form);
      setUser(data.user);
      toast('Profile updated', 'success');
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword() {
    if (pwd.next !== pwd.confirm) return toast("Passwords don't match", 'error');
    if (pwd.next.length < 6) return toast('Password must be 6+ chars', 'error');
    setSavingPwd(true);
    try {
      await api.post('/profile/password', { currentPassword: pwd.current, newPassword: pwd.next });
      toast('Password changed', 'success');
      setPwd({ current: '', next: '', confirm: '' });
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    } finally {
      setSavingPwd(false);
    }
  }

  async function uploadAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast('Max 2MB allowed', 'error');
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const { data } = await api.post('/profile/avatar', { avatar: reader.result });
        setUser(data.user);
        toast('Avatar updated', 'success');
      } catch (e2) {
        toast(getErrorMessage(e2), 'error');
      }
    };
    reader.readAsDataURL(file);
  }

  async function deleteAccount() {
    if (!confirm('This is permanent. Delete your account?')) return;
    try {
      await api.delete('/profile');
      toast('Account deleted', 'success');
      logout();
    } catch (e) {
      toast(getErrorMessage(e), 'error');
    }
  }

  const initials = user.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="max-w-5xl mx-auto">
      <PageHeader title="Profile" description="Manage your personal details and account security." />

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Avatar card */}
        <div className="card p-6 lg:col-span-1 text-center">
          <div className="relative inline-block">
            <div
              className="w-32 h-32 rounded-full mx-auto flex items-center justify-center text-3xl font-display font-extrabold overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))',
                color: 'var(--text-on-accent)',
              }}
            >
              {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : initials}
            </div>
            <label
              className="absolute bottom-1 right-1 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--bg-border)', color: 'var(--accent)' }}
            >
              <Camera size={14} />
              <input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
            </label>
          </div>
          <h2 className="font-display font-bold text-xl mt-4" style={{ color: 'var(--text-primary)' }}>
            {user.name}
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {user.role === 'admin' ? 'Faculty / Admin' : 'Student'} • {user.studentId}
          </p>

          <div className="grid grid-cols-3 gap-2 mt-6">
            <div className="p-3 rounded-xl" style={{ background: 'var(--bg-primary)', border: '1px solid var(--bg-border)' }}>
              <div className="text-xl font-extrabold" style={{ color: 'var(--accent)' }}>{tasks.length}</div>
              <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Tasks Done</div>
            </div>
            <div className="p-3 rounded-xl" style={{ background: 'var(--bg-primary)', border: '1px solid var(--bg-border)' }}>
              <div className="text-xl font-extrabold" style={{ color: 'var(--success)' }}>82%</div>
              <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Attend.</div>
            </div>
            <div className="p-3 rounded-xl" style={{ background: 'var(--bg-primary)', border: '1px solid var(--bg-border)' }}>
              <div className="text-xl font-extrabold" style={{ color: 'var(--warning)' }}>{notes.length}</div>
              <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Notes</div>
            </div>
          </div>
        </div>

        {/* Edit profile + change password */}
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-6">
            <h3 className="font-display font-bold text-lg mb-4" style={{ color: 'var(--text-primary)' }}>
              Personal details
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="label">Full name</label>
                <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Student ID</label>
                <div className="relative">
                  <Hash size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input className="input pl-10" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="label">Branch</label>
                <div className="relative">
                  <GraduationCap size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input className="input pl-10" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="label">Year</label>
                <input className="input" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} />
              </div>
              <div>
                <label className="label">Email</label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input className="input pl-10" value={user.email} disabled />
                </div>
              </div>
              <div>
                <label className="label">Phone</label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input className="input pl-10" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-4">
              <button onClick={saveProfile} disabled={savingProfile} className="btn btn-primary">
                <Save size={14} /> {savingProfile ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Lock size={18} style={{ color: 'var(--accent)' }} />
              <h3 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                Change password
              </h3>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="label">Current</label>
                <input type="password" className="input" value={pwd.current} onChange={(e) => setPwd({ ...pwd, current: e.target.value })} />
              </div>
              <div>
                <label className="label">New</label>
                <input type="password" className="input" value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} />
              </div>
              <div>
                <label className="label">Confirm</label>
                <input type="password" className="input" value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} />
              </div>
            </div>
            <div className="flex justify-end mt-4">
              <button onClick={changePassword} disabled={savingPwd} className="btn btn-primary">
                <Save size={14} /> {savingPwd ? 'Updating…' : 'Update password'}
              </button>
            </div>
          </div>

          <div className="card p-6" style={{ borderColor: 'var(--danger)' }}>
            <h3 className="font-display font-bold text-lg mb-1" style={{ color: 'var(--danger)' }}>
              Danger zone
            </h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
              Permanently delete your account and all associated data. This cannot be undone.
            </p>
            <button onClick={deleteAccount} className="btn btn-danger">
              <Trash2 size={14} /> Delete account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}