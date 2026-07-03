import axios, { AxiosError } from 'axios';

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError<{ error?: string }>) => {
    if (error.response?.status === 401 && typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
      // Only redirect from protected pages
      if (
        window.location.pathname.startsWith('/dashboard') ||
        window.location.pathname.startsWith('/timetable') ||
        window.location.pathname.startsWith('/tasks') ||
        window.location.pathname.startsWith('/attendance') ||
        window.location.pathname.startsWith('/notices') ||
        window.location.pathname.startsWith('/notes') ||
        window.location.pathname.startsWith('/profile') ||
        window.location.pathname.startsWith('/settings')
      ) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.error || err.message;
  }
  if (err instanceof Error) return err.message;
  return 'Something went wrong';
}