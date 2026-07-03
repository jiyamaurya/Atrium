'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  CalendarDays,
  CheckSquare,
  BarChart3,
  Megaphone,
  NotebookPen,
  Users,
  ArrowRight,
  Sparkles,
  GraduationCap,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';

const FEATURES = [
  { icon: CalendarDays, title: 'Weekly Timetable', desc: 'A clean weekly grid, color-coded by subject, ready at a glance.' },
  { icon: CheckSquare, title: 'Assignment Tracker', desc: 'Kanban-style task board with priorities, due dates and drag-and-drop.' },
  { icon: BarChart3, title: 'Attendance Insights', desc: 'Donut charts and per-subject thresholds to stay above the line.' },
  { icon: Megaphone, title: 'Notice Board', desc: 'Official announcements from faculty, searchable and always current.' },
  { icon: NotebookPen, title: 'Rich Notes', desc: 'A quiet editor with subjects, pinned notes and attachments.' },
  { icon: Users, title: 'Batches & Faculty', desc: 'Faculty incharge a batch, students belong — tasks and attendance flow both ways.' },
];

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
      <div
        className="absolute -top-40 -left-40 w-[36rem] h-[36rem] rounded-full blur-3xl opacity-30 animate-float pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--accent), transparent 70%)' }}
      />
      <div
        className="absolute -bottom-32 -right-32 w-[32rem] h-[32rem] rounded-full blur-3xl opacity-20 animate-float pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--accent-hover), transparent 70%)', animationDelay: '2s' }}
      />

      <header className="relative z-10">
        <nav className="max-w-7xl mx-auto px-6 lg:px-10 py-5 flex items-center justify-between">
          <Logo />
          <div className="hidden md:flex items-center gap-7 text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
            <a href="#features" className="hover:opacity-100" style={{ color: 'inherit' }}>Features</a>
            <a href="#how" className="hover:opacity-100">How it works</a>
            <a href="#faq" className="hover:opacity-100">FAQ</a>
          </div>
          <div className="flex items-center gap-2">
            <ThemeSwitcher compact />
            <Link href="/login" className="btn btn-ghost hidden sm:inline-flex">Sign in</Link>
            <Link href="/signup" className="btn btn-primary">Get started <ArrowRight size={16} /></Link>
          </div>
        </nav>
      </header>

      <section className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 pt-12 lg:pt-20 pb-16 grid lg:grid-cols-2 gap-12 items-center">
        <div className="animate-fade-in">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6"
            style={{
              background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
              color: 'var(--accent)',
            }}
          >
            <Sparkles size={14} /> A quieter way to manage campus life
          </div>
          <h1
            className="font-display font-light text-5xl md:text-6xl lg:text-7xl tracking-tight leading-[1.05]"
            style={{ color: 'var(--text-primary)' }}
          >
            <span style={{ fontWeight: 700 }}>Atrium</span> —{' '}
            <span className="gradient-text">the campus</span>, in one calm room.
          </h1>
          <p className="text-lg mt-6 max-w-xl leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Tasks, attendance, timetable, notes and notices — refined for students and faculty who would rather focus on the work than the tool.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-8">
            <Link href="/signup" className="btn btn-primary px-6 py-3 text-base">
              Create your account <ArrowRight size={18} />
            </Link>
            <Link href="/login" className="btn btn-secondary px-6 py-3 text-base">
              I already have one
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-8 text-sm" style={{ color: 'var(--text-muted)' }}>
            <span className="flex items-center gap-1.5"><ShieldCheck size={14} style={{ color: 'var(--accent)' }} /> Secure JWT auth</span>
            <span className="flex items-center gap-1.5"><GraduationCap size={14} style={{ color: 'var(--accent)' }} /> Students &amp; faculty</span>
            <span className="flex items-center gap-1.5"><Clock size={14} style={{ color: 'var(--accent)' }} /> Ready in 60 seconds</span>
          </div>
        </div>

        {/* Floating preview */}
        <div className="relative animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="relative card glass-strong p-5 shadow-2xl card-hover">
            <div className="flex items-center gap-1.5 pb-3 mb-4" style={{ borderBottom: '1px solid var(--bg-border)' }}>
              <span className="w-3 h-3 rounded-full" style={{ background: '#ef4444' }} />
              <span className="w-3 h-3 rounded-full" style={{ background: '#f59e0b' }} />
              <span className="w-3 h-3 rounded-full" style={{ background: '#10b981' }} />
              <span className="ml-3 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                atrium.app / dashboard
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                { label: 'Tasks', val: '07', c: 'var(--accent)' },
                { label: 'Attend.', val: '82%', c: 'var(--success)' },
                { label: 'Notices', val: '03', c: 'var(--warning)' },
              ].map((s) => (
                <div key={s.label} className="rounded-xl p-3" style={{ background: 'var(--bg-primary)', border: '1px solid var(--bg-border)' }}>
                  <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    {s.label}
                  </div>
                  <div className="text-2xl font-bold mt-1" style={{ color: s.c }}>{s.val}</div>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              {[
                { t: 'Algorithms — graph traversal', s: 'Due tomorrow', p: 'high' },
                { t: 'OS lab submission', s: 'Due in 3 days', p: 'medium' },
                { t: 'Math tutorial sheet', s: 'Done', p: 'low', done: true },
              ].map((row, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5"
                  style={{ background: 'var(--bg-primary)', border: '1px solid var(--bg-border)' }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        background: row.done ? 'var(--success)' : row.p === 'high' ? 'var(--danger)' : 'var(--warning)',
                      }}
                    />
                    <span
                      className="text-sm font-medium"
                      style={{
                        color: 'var(--text-primary)',
                        textDecoration: row.done ? 'line-through' : 'none',
                        opacity: row.done ? 0.6 : 1,
                      }}
                    >
                      {row.t}
                    </span>
                  </div>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{row.s}</span>
                </div>
              ))}
            </div>
          </div>
          <div
            className="absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl opacity-60 -z-10"
            style={{ background: 'var(--accent)' }}
          />
        </div>
      </section>

      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 py-20">
        <div className="text-center mb-12">
          <h2 className="font-display font-light text-3xl md:text-4xl mb-3" style={{ color: 'var(--text-primary)' }}>
            Everything you need, <span style={{ fontWeight: 700 }}>nothing you don't</span>
          </h2>
          <p className="max-w-2xl mx-auto" style={{ color: 'var(--text-muted)' }}>
            Six focused modules. Quiet by default. Powerful when you need it.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="card card-hover p-6 animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{
                    background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
                    color: 'var(--accent)',
                  }}
                >
                  <Icon size={22} />
                </div>
                <h3 className="font-display font-bold text-lg mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  {f.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="how" className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 py-20">
        <div className="card glass-strong p-10 md:p-14 text-center" style={{ borderRadius: '2rem' }}>
          <h2 className="font-display font-light text-3xl md:text-4xl mb-4" style={{ color: 'var(--text-primary)' }}>
            Up and running in <span style={{ fontWeight: 700 }}>60 seconds</span>
          </h2>
          <p className="max-w-2xl mx-auto mb-10" style={{ color: 'var(--text-muted)' }}>
            Three quick steps. No setup wizard. No clutter.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { n: '01', t: 'Create your account', d: 'Students sign up with their college ID. Faculty with their staff ID.' },
              { n: '02', t: 'Pick a theme', d: 'Six curated themes. Switch any time.' },
              { n: '03', t: 'Manage your day', d: 'Tasks, attendance, notes — done.' },
            ].map((s, i) => (
              <div key={i} className="text-left">
                <div className="text-5xl font-display font-light mb-3" style={{ color: 'var(--accent)', opacity: 0.7 }}>
                  {s.n}
                </div>
                <div className="font-display font-bold text-lg mb-1.5" style={{ color: 'var(--text-primary)' }}>{s.t}</div>
                <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{s.d}</div>
              </div>
            ))}
          </div>
          <Link href="/signup" className="btn btn-primary px-7 py-3 mt-10">
            Create your account <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section id="faq" className="relative z-10 max-w-4xl mx-auto px-6 lg:px-10 py-20">
        <h2 className="font-display font-light text-3xl md:text-4xl mb-10 text-center" style={{ color: 'var(--text-primary)' }}>
          <span style={{ fontWeight: 700 }}>Common questions</span>
        </h2>
        <div className="space-y-3">
          {[
            { q: 'Is Atrium really free?', a: 'Yes. Open-source, no paywalls, no premium tiers.' },
            { q: 'Do I need MongoDB to try it?', a: 'No. Atrium boots with an in-memory store so you can explore immediately. Set DISABLE_SEED=true to start completely empty.' },
            { q: 'Can faculty post notices?', a: 'Yes. Faculty can post announcements and assign tasks to entire batches in one action.' },
            { q: 'What about my data privacy?', a: 'Your data lives in your own database (MongoDB Atlas in production). We don\'t proxy it through any third party.' },
          ].map((item, i) => (
            <details key={i} className="card p-5 group" style={{ borderRadius: '0.85rem' }}>
              <summary className="cursor-pointer font-semibold flex items-center justify-between" style={{ color: 'var(--text-primary)' }}>
                {item.q}
                <span className="transition-transform group-open:rotate-45" style={{ color: 'var(--accent)' }}>+</span>
              </summary>
              <p className="mt-3 text-sm" style={{ color: 'var(--text-muted)' }}>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 py-10 mt-10" style={{ borderTop: '1px solid var(--bg-border)' }}>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <Logo />
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            © {new Date().getFullYear()} Atrium. A quieter campus suite.
          </p>
        </div>
      </footer>
    </main>
  );
}