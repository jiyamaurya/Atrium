'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { api, getErrorMessage } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setUser(data.user);
      toast(`Welcome back, ${data.user.name.split(' ')[0]}.`, 'success');
      router.push('/dashboard');
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex">
      <aside
        className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, var(--bg-surface), var(--bg-primary))', minWidth: '40%' }}
      >
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div
          className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-30 animate-float"
          style={{ background: 'var(--accent)' }}
        />
        <div className="relative z-10">
          <Logo size={40} />
        </div>
        <div className="relative z-10">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-5"
            style={{ background: 'color-mix(in srgb, var(--accent) 14%, transparent)', color: 'var(--accent)' }}
          >
            Welcome back
          </div>
          <h1 className="font-display font-light text-5xl leading-tight mb-4" style={{ color: 'var(--text-primary)' }}>
            <span style={{ fontWeight: 700 }}>Welcome</span> to your{' '}
            <span className="gradient-text">Atrium</span>.
          </h1>
          <p className="text-lg max-w-md" style={{ color: 'var(--text-muted)' }}>
            Tasks, attendance, timetable and notes — synced and ready the moment you sign in.
          </p>
        </div>
        <div className="relative z-10 flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--accent)' }} />
          JWT-secured session • httpOnly cookies
        </div>
      </aside>

      <section className="flex-1 flex items-center justify-center p-6 lg:p-12 relative">
        <div className="absolute top-6 right-6">
          <ThemeSwitcher compact />
        </div>
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden mb-8 flex justify-center">
            <Logo size={36} />
          </div>
          <h2 className="font-display font-bold text-3xl mb-1.5" style={{ color: 'var(--text-primary)' }}>
            Sign in
          </h2>
          <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
            Don't have an account?{' '}
            <Link href="/signup" className="font-semibold" style={{ color: 'var(--accent)' }}>
              Create one
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  className="input pl-10"
                  placeholder="you@campus.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="label mb-0">Password</label>
                <a href="#" className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                  Forgot?
                </a>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                <input
                  type={show ? 'text' : 'password'}
                  className="input pl-10 pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer select-none" style={{ color: 'var(--text-muted)' }}>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded accent-[var(--accent)]"
              />
              Remember me on this device
            </label>

            <button type="submit" disabled={loading} className="btn btn-primary w-full py-3 text-base">
              {loading ? 'Signing in…' : (<>Sign in <ArrowRight size={16} /></>)}
            </button>
          </form>

          <div className="mt-6 p-4 rounded-xl text-xs" style={{ background: 'var(--bg-surface)', border: '1px dashed var(--bg-border)' }}>
            <div className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              Demo credentials
            </div>
            <div style={{ color: 'var(--text-muted)' }}>
              Student → <code style={{ color: 'var(--accent)' }}>student@atrium.app</code> / <code style={{ color: 'var(--accent)' }}>student123</code>
              <br />
              Faculty → <code style={{ color: 'var(--accent)' }}>faculty@atrium.app</code> / <code style={{ color: 'var(--accent)' }}>Faculty@2026</code>
            </div>
            <div className="mt-2" style={{ color: 'var(--text-muted)' }}>
              Tip: disable demo accounts by setting <code style={{ color: 'var(--accent)' }}>DISABLE_SEED=true</code> in <code>backend/.env</code>.
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}