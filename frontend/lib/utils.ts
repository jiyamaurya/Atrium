import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(d: string | Date): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatRelative(d: string | Date): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`;
  return formatDate(date);
}

export function isOverdue(d: string | Date): boolean {
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.getTime() < Date.now() - 24 * 60 * 60 * 1000;
}

export function priorityColor(p: 'low' | 'medium' | 'high'): string {
  if (p === 'high') return 'var(--danger)';
  if (p === 'medium') return 'var(--warning)';
  return 'var(--success)';
}

export function subjectColor(subject: string): string {
  const colors = ['#00C9A7', '#A855F7', '#F59E0B', '#3B82F6', '#EC4899', '#10B981', '#F97316', '#6366F1'];
  let hash = 0;
  for (let i = 0; i < subject.length; i++) hash = (hash * 31 + subject.charCodeAt(i)) & 0xffffffff;
  return colors[Math.abs(hash) % colors.length];
}

export function attendanceColor(pct: number): string {
  if (pct >= 75) return 'var(--success)';
  if (pct >= 65) return 'var(--warning)';
  return 'var(--danger)';
}

export function avatarUrl(name: string): string {
  const initials = encodeURIComponent(name.split(' ').map((n) => n[0]).slice(0, 2).join(''));
  return `https://ui-avatars.com/api/?name=${initials}&background=00C9A7&color=0D1B2A&bold=true`;
}

export function getDayName(): string {
  return new Date().toLocaleDateString('en-US', { weekday: 'long' });
}