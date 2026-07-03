// ID and password validation rules
// Student ID: BRANCH-YEAR-####  e.g. CS-2024-0001
// Teacher ID: T####             e.g. T0001

export const STUDENT_ID_REGEX = /^[A-Z]{2,4}-\d{4}-\d{3,4}$/;
export const TEACHER_ID_REGEX = /^T\d{4,5}$/;

export function detectRoleFromId(id) {
  if (!id) return null;
  if (STUDENT_ID_REGEX.test(id)) return 'student';
  if (TEACHER_ID_REGEX.test(id)) return 'admin';
  return null;
}

export function validateStudentPassword(pw) {
  if (!pw || pw.length < 6) return 'Password must be at least 6 characters';
  return null;
}

export function validateTeacherPassword(pw) {
  if (!pw || pw.length < 8) return 'Password must be at least 8 characters';
  if (!/[0-9]/.test(pw)) return 'Password must contain at least one number';
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pw)) return 'Password must contain at least one special character';
  return null;
}