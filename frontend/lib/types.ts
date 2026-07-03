export type UserRole = 'student' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  studentId: string;
  role: UserRole;
  branch?: string;
  year?: string;
  phone?: string;
  avatar?: string;
  createdAt?: string;
}

export interface Task {
  _id: string;
  userId: string;
  title: string;
  subject?: string;
  description?: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'inprogress' | 'done';
  createdAt?: string;
}

export interface TimetableEntry {
  _id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  time: string;
  subject: string;
  room?: string;
  teacher?: string;
  createdAt?: string;
}

export interface AttendanceRecord {
  _id: string;
  userId: string;
  subject: string;
  date: string;
  status: 'present' | 'absent';
}

export interface Notice {
  _id: string;
  adminId: string;
  adminName: string;
  title: string;
  content: string;
  category: 'Exam' | 'Event' | 'General';
  fileUrl?: string;
  createdAt: string;
}

export interface Note {
  _id: string;
  userId: string;
  title: string;
  content: string;
  subject?: string;
  isPinned: boolean;
  attachments: { url: string; filename: string }[];
  createdAt: string;
}