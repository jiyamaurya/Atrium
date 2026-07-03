'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, User, Hash, ArrowRight, Check } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { api, getErrorMessage } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';

interface Errors {
  name?: string;
  email?: string;
  studentId?: string;
  password?: string;
  confirm?: string;
}

const STUDENT_REGEX = /^[A-Z]{2,4}-\d{4}-\d{3,4}$/;
const TEACHER_REGEX = /^T\d{4,5}$/;

function detectRole(id: string): 'student' | 'admin' | null {
  if (STUDENT_REGEX.test(id)) return 'student';
  if (TEACHER_REGEX.test(id)) return 'admin';
  return null;
}

function validate(form: { name: string; email: string; studentId: string; password: string; confirm: string }): Errors {
  const e: Errors = {};
  if (!form.name || form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
  if (!form.email) e.email = 'Email is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';
  if (!form.studentId) e.studentId = 'ID is required';
  else if (!detectRole(form.studentId)) e.studentId = 'Format: CS-2024-0001 (student) or T0001 (faculty)';
  if (!form.password) e.password = 'Password is required';
  else {
    const role = detectRole(form.studentId);
    if (role === 'admin') {
      if (form.password.length < 8) e.password = 'Minimum 8 characters';
      else if (!/[0-9]/.test(form.password)) e.password = 'Must contain at least 1 number';
      else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.password))
        e.password = 'Must contain at least 1 special character';
    } else {
      if (form.password.length < 6) e.password = 'Minimum 6 characters';
    }
  }
  if (form.password !== form.confirm) e.confirm = "Passwords don't match";
  return e;
}

export default function SignupPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', studentId: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [roleHint, setRoleHint] = useState<'student' | 'admin' | null>(null);

  useEffect(() => {
    setRoleHint(detectRole(form.studentId));
    setErrors(validate(form));
  }, [form]);

  function update<K extends keyof typeof form>(key: K, val: string) {
    setForm({ ...form, [key]: val });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast('Please fix the errors above', 'error');
      return;
    }
    setLoading(true);
    try {
      const role = detectRole(form.studentId);
      const { data } = await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        studentId: form.studentId,
        password: form.password,
        role,
      });
      setUser(data.user);
      toast(`Welcome to Atrium, ${data.user.name.split(' ')[0]}.`, 'success');
      router.push('/dashboard');
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }

  const field = (key: keyof typeof form, placeholder: string, type: string = 'text', Icon: any) => (
    <div className="relative">
      <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
      <input
        type={type}
        className="input pl-10"
        placeholder={placeholder}
        value={form[key]}
        onChange={(e) => update(key, e.target.value)}
      />
      {errors[key] && (
        <p className="text-xs mt-1.5" style={{ color: 'var(--danger)' }}>{errors[key]}</p>
      )}
    </div>
  );

  return (
    <main className="min-h-screen flex">
      <aside
        className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, var(--bg-surface), var(--bg-primary))', minWidth: '40%' }}
      >
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div
          className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-30 animate-float"
          style={{ background: 'var(--accent-hover)', animationDelay: '1s' }}
        />
        <div className="relative z-10">
          <Logo size={40} />
        </div>
        <div className="relative z-10">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-5"
            style={{ background: 'color-mix(in srgb, var(--accent) 14%, transparent)', color: 'var(--accent)' }}
          >
            Two minutes to a calmer semester
          </div>
          <h1 className="font-display font-light text-5xl leading-tight mb-4" style={{ color: 'var(--text-primary)' }}>
            <span style={{ fontWeight: 700 }}>Begin</span> where you are.
          </h1>
          <p className="text-lg max-w-md" style={{ color: 'var(--text-muted)' }}>
            Your ID tells us whether you're a student or faculty. Everything else is automatic.
          </p>
          <ul className="mt-6 space-y-2 text-sm" style={{ color: 'var(--text-muted)' }}>
            {[
              { id: 'CS-2024-0001', label: 'Student — your college ID' },
              { id: 'T0001', label: 'Faculty — your staff ID' },
            ].map((row) => (
              <li key={row.id} className="flex items-center gap-2">
                <Check size={14} style={{ color: 'var(--accent)' }} />
                <code style={{ color: 'var(--accent)' }}>{row.id}</code> — {row.label}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative z-10 text-xs" style={{ color: 'var(--text-muted)' }}>
          Already a member?{' '}
          <Link href="/login" className="font-semibold" style={{ color: 'var(--accent)' }}>Sign in</Link>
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
            Create account
          </h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link href="/login" className="font-semibold" style={{ color: 'var(--accent)' }}>
              Sign in
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full name</label>
              {field('name', 'Jane Doe', 'text', User)}
            </div>
            <div>
              <label className="label">Email</label>
              {field('email', 'you@campus.edu', 'email', Mail)}
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="label mb-0">College / Staff ID</label>
                {roleHint && (
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                    style={{
                      background:
                        roleHint === 'student'
                          ? 'color-mix(in srgb, var(--accent) 18%, transparent)'
                          : 'color-mix(in srgb, var(--warning) 18%, transparent)',
                      color: roleHint === 'student' ? 'var(--accent)' : 'var(--warning)',
                    }}
                  >
                    {roleHint === 'student' ? 'Student' : 'Faculty'}
                  </span>
                )}
              </div>
              {field('studentId', 'CS-2024-0001  or  T0001', 'text', Hash)}
              <p className="text-[11px] mt-1.5" style={{ color: 'var(--text-muted)' }}>
                Students: <code style={{ color: 'var(--accent)' }}>BRANCH-YEAR-NNNN</code> (e.g., CS-2024-0001).
                Faculty: <code style={{ color: 'var(--accent)' }}>TNNNN</code> (e.g., T0001).
              </p>
            </div>

            <div>
              <label className="label">
                Password{' '}
                <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '11px' }}>
                  {roleHint === 'admin' ? '(8+ chars, 1 number, 1 special)' : '(6+ chars)'}
                </span>
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                <input
                  type={show ? 'text' : 'password'}
                  className="input pl-10 pr-10"
                  placeholder={roleHint === 'admin' ? 'e.g. Faculty@2026' : '6+ characters'}
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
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
              {errors.password && (
                <p className="text-xs mt-1.5" style={{ color: 'var(--danger)' }}>{errors.password}</p>
              )}
            </div>

            <div>
              <label className="label">Confirm password</label>
              {field('confirm', 'Repeat password', 'password', Lock)}
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary w-full py-3 text-base mt-2">
              {loading ? 'Creating account…' : (<>Create account <ArrowRight size={16} /></>)}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}