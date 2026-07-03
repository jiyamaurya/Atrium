// In-memory store — rich demo data for presentations.
// Set DISABLE_SEED=true in .env to start with an empty database.

import bcrypt from 'bcryptjs';

let nextId = 1;
const nextIdFor = () => `${Date.now().toString(36)}${(nextId++).toString(36)}`;

export function seedInMemoryStore(store) {
  store.users.length = 0;
  store.tasks.length = 0;
  store.timetable.length = 0;
  store.attendance.length = 0;
  store.notices.length = 0;
  store.notes.length = 0;
  store.batches = store.batches || [];
  store.batches.length = 0;

  if (process.env.DISABLE_SEED === 'true') {
    console.log('[seed] DISABLE_SEED=true — store is empty. Create accounts from signup.');
    return;
  }

  console.log('[seed] Loading presentation data…');

  // ── USERS ──────────────────────────────────────────────────────────────
  // 1 faculty
  const facultyId = nextIdFor();
  store.users.push({
    _id: facultyId,
    name: 'Dr. Priya Sharma',
    email: 'faculty@atrium.app',
    password: bcrypt.hashSync('Faculty@2026', 10),
    studentId: 'T0001',
    role: 'admin',
    branch: 'Computer Science',
    year: 'Faculty',
    phone: '+91 98765 43210',
    avatar: '',
    createdAt: new Date(),
  });

  // 1 primary demo student (login with this one)
  const studentId = nextIdFor();
  store.users.push({
    _id: studentId,
    name: 'Aarav Patel',
    email: 'student@atrium.app',
    password: bcrypt.hashSync('student123', 10),
    studentId: 'CS-2024-0001',
    role: 'student',
    branch: 'Computer Science',
    year: '2nd Year',
    phone: '+91 99887 76655',
    avatar: '',
    createdAt: new Date(),
  });

  // 4 additional students for the batches
  const otherStudents = [
    { name: 'Riya Mehta', studentId: 'CS-2024-0002', email: 'riya@atrium.app', branch: 'Computer Science', year: '2nd Year' },
    { name: 'Kunal Verma', studentId: 'CS-2024-0003', email: 'kunal@atrium.app', branch: 'Computer Science', year: '2nd Year' },
    { name: 'Sneha Iyer', studentId: 'CS-2024-0004', email: 'sneha@atrium.app', branch: 'Computer Science', year: '2nd Year' },
    { name: 'Aditya Rao', studentId: 'CS-2024-0005', email: 'aditya@atrium.app', branch: 'Computer Science', year: '2nd Year' },
    { name: 'Megha Kapoor', studentId: 'EC-2023-0001', email: 'megha@atrium.app', branch: 'Electronics', year: '3rd Year' },
    { name: 'Vikram Singh', studentId: 'EC-2023-0002', email: 'vikram@atrium.app', branch: 'Electronics', year: '3rd Year' },
    { name: 'Tanya Bose', studentId: 'EC-2023-0003', email: 'tanya@atrium.app', branch: 'Electronics', year: '3rd Year' },
  ];
  const otherStudentIds = [];
  for (const s of otherStudents) {
    const id = nextIdFor();
    otherStudentIds.push(id);
    store.users.push({
      _id: id,
      name: s.name,
      email: s.email,
      password: bcrypt.hashSync('student123', 10),
      studentId: s.studentId,
      role: 'student',
      branch: s.branch,
      year: s.year,
      phone: '',
      avatar: '',
      createdAt: new Date(),
    });
  }
  // otherStudents[0..3] = CS-2024 batch, [4..6] = EC-2023 batch
  const csBatchStudents = [studentId, ...otherStudentIds.slice(0, 4)];
  const ecBatchStudents = otherStudentIds.slice(4);

  // ── BATCHES ─────────────────────────────────────────────────────────────
  // CS-2024-A — Aarav is here, faculty is incharge
  const batchAId = nextIdFor();
  store.batches.push({
    _id: batchAId,
    name: 'CS-2024-A',
    enrollmentYear: '2024',
    branch: 'CS',
    branchName: 'Computer Science',
    section: 'A',
    subject: 'Data Structures',
    adminIds: [facultyId],
    studentIds: csBatchStudents,
    createdAt: new Date(),
  });

  // EC-2023-A — faculty also incharges this one
  const batchBId = nextIdFor();
  store.batches.push({
    _id: batchBId,
    name: 'EC-2023-A',
    enrollmentYear: '2023',
    branch: 'EC',
    branchName: 'Electronics & Communication',
    section: 'A',
    subject: 'Digital Signal Processing',
    adminIds: [facultyId],
    studentIds: ecBatchStudents,
    createdAt: new Date(),
  });

  // CS-2024-B — different faculty incharge (not logged in demo)
  const batchCId = nextIdFor();
  store.batches.push({
    _id: batchCId,
    name: 'CS-2024-B',
    enrollmentYear: '2024',
    branch: 'CS',
    branchName: 'Computer Science',
    section: 'B',
    subject: 'Operating Systems',
    adminIds: [],
    studentIds: [],
    createdAt: new Date(),
  });

  // ── TIMETABLE ───────────────────────────────────────────────────────────
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const slots = ['09:00', '10:30', '13:00', '14:30'];
  const subjects = [
    { name: 'Data Structures', room: 'CS-201', teacher: 'Dr. Verma' },
    { name: 'Operating Systems', room: 'CS-105', teacher: 'Prof. Iyer' },
    { name: 'Database Systems', room: 'CS-310', teacher: 'Dr. Kapoor' },
    { name: 'Discrete Mathematics', room: 'MA-202', teacher: 'Prof. Nair' },
    { name: 'Computer Networks', room: 'CS-204', teacher: 'Dr. Singh' },
  ];
  let si = 0;
  for (const day of days) {
    for (let i = 0; i < slots.length; i++) {
      const s = subjects[(si++) % subjects.length];
      store.timetable.push({
        _id: nextIdFor(),
        day,
        time: slots[i],
        subject: s.name,
        room: s.room,
        teacher: s.teacher,
        createdAt: new Date(),
      });
    }
  }

  // ── TASKS for Aarav ─────────────────────────────────────────────────────
  store.tasks.push(
    {
      _id: nextIdFor(),
      userId: studentId,
      title: 'DSA Assignment — Graph Traversal',
      subject: 'Data Structures',
      description: 'Implement BFS and DFS on a weighted graph. Submit PDF report with complexity analysis.',
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      priority: 'high',
      status: 'todo',
      createdAt: new Date(),
    },
    {
      _id: nextIdFor(),
      userId: studentId,
      title: 'OS Lab — Process Scheduling',
      subject: 'Operating Systems',
      description: 'Simulate Round Robin and SJF scheduling algorithms. Compare average waiting time.',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      priority: 'medium',
      status: 'inprogress',
      createdAt: new Date(),
    },
    {
      _id: nextIdFor(),
      userId: studentId,
      title: 'DBMS Group Project Proposal',
      subject: 'Database Systems',
      description: 'Form a team of 4, pick a topic (Library Mgmt / Hospital Mgmt / E-commerce) and submit a 2-page proposal.',
      dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      priority: 'high',
      status: 'inprogress',
      createdAt: new Date(),
    },
    {
      _id: nextIdFor(),
      userId: studentId,
      title: 'Math Tutorial Sheet 4',
      subject: 'Discrete Mathematics',
      description: 'Solve problems 1–12 from the Linear Algebra chapter.',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      priority: 'low',
      status: 'todo',
      createdAt: new Date(),
    },
    {
      _id: nextIdFor(),
      userId: studentId,
      title: 'Networks Reading — TCP/IP',
      subject: 'Computer Networks',
      description: 'Read chapters 4–6 of Tanenbaum and prepare a one-page summary.',
      dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      priority: 'medium',
      status: 'done',
      createdAt: new Date(),
    },
  );

  // ── TASKS assigned to other CS-2024-A students (so they show in batch view) ──
  for (const sid of csBatchStudents) {
    if (sid === studentId) continue;
    store.tasks.push({
      _id: nextIdFor(),
      userId: sid,
      title: 'DSA Assignment — Graph Traversal',
      subject: 'Data Structures',
      description: 'Group assignment — submit via course portal.',
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      priority: 'high',
      status: 'todo',
      createdAt: new Date(),
    });
  }

  // ── ATTENDANCE for Aarav ───────────────────────────────────────────────
  for (const subject of subjects) {
    for (let d = 0; d < 25; d++) {
      store.attendance.push({
        _id: nextIdFor(),
        userId: studentId,
        subject: subject.name,
        date: new Date(Date.now() - d * 24 * 60 * 60 * 1000),
        status: Math.random() > 0.18 ? 'present' : 'absent',
      });
    }
  }

  // ── ATTENDANCE for CS-2024-A batch on recent dates (so admin can see history) ──
  const subjectsCS = ['Data Structures', 'Operating Systems', 'Database Systems'];
  for (let d = 0; d < 5; d++) {
    const date = new Date(Date.now() - d * 24 * 60 * 60 * 1000);
    for (const subject of subjectsCS) {
      for (const sid of csBatchStudents) {
        store.attendance.push({
          _id: nextIdFor(),
          userId: sid,
          subject,
          date,
          status: Math.random() > 0.2 ? 'present' : 'absent',
        });
      }
    }
  }

  // ── NOTES for Aarav ─────────────────────────────────────────────────────
  store.notes.push(
    {
      _id: nextIdFor(),
      userId: studentId,
      title: 'DSA Quick Revision — Trees',
      content: '<h2>Binary Trees</h2><p>A binary tree is a hierarchical data structure where each node has at most two children — left and right.</p><ul><li><strong>Height:</strong> longest path from root to leaf</li><li><strong>Types:</strong> Full, Complete, Perfect, Balanced, BST</li></ul><h3>Traversals</h3><p>Pre-order (Root → Left → Right), In-order (Left → Root → Right), Post-order (Left → Right → Root), Level-order (BFS).</p><h3>Time complexities</h3><ul><li>Search: O(n) worst, O(log n) for balanced</li><li>Insert: O(log n) for balanced</li></ul>',
      subject: 'Data Structures',
      isPinned: true,
      attachments: [],
      createdAt: new Date(),
    },
    {
      _id: nextIdFor(),
      userId: studentId,
      title: 'SQL Cheatsheet',
      content: '<h2>Essential SQL</h2><p><strong>SELECT</strong> — retrieve data</p><p><strong>JOIN</strong> — combine tables (INNER, LEFT, RIGHT, FULL)</p><p><strong>GROUP BY</strong> + aggregate functions (COUNT, SUM, AVG)</p><p><strong>WHERE</strong> vs <strong>HAVING</strong> — WHERE filters rows before grouping; HAVING filters after.</p>',
      subject: 'Database Systems',
      isPinned: false,
      attachments: [],
      createdAt: new Date(),
    },
    {
      _id: nextIdFor(),
      userId: studentId,
      title: 'Process vs Thread',
      content: '<h2>Key difference</h2><p>A <strong>process</strong> has its own memory space. A <strong>thread</strong> shares memory with other threads in the same process.</p><p>Threads are lightweight, faster to create, but need synchronization (mutex, semaphores).</p>',
      subject: 'Operating Systems',
      isPinned: false,
      attachments: [],
      createdAt: new Date(),
    },
  );

  // ── NOTICES by Dr. Priya Sharma ─────────────────────────────────────────
  store.notices.push(
    {
      _id: nextIdFor(),
      adminId: facultyId,
      adminName: 'Dr. Priya Sharma',
      title: 'Mid-Semester Examination Schedule',
      content: 'Mid-semester examinations will be held from July 14 to July 22 across all departments.\n\nKey points:\n\n• Hall tickets will be available from July 10 on the student portal\n• Reporting time: 30 minutes before the exam\n• No electronic devices allowed inside the exam hall\n• Seating arrangement will be displayed outside each room on the day of the exam\n\nFor any queries, contact your department office between 10 AM and 4 PM.',
      category: 'Exam',
      fileUrl: '',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
    {
      _id: nextIdFor(),
      adminId: facultyId,
      adminName: 'Dr. Priya Sharma',
      title: 'HackCampus 2026 — Registrations Open',
      content: 'Our annual 36-hour hackathon kicks off August 5, 6 PM at the Main Auditorium.\n\nTracks this year:\n• Artificial Intelligence\n• Climate & Sustainability\n• Healthcare Innovation\n• Education Technology\n\nForm a team of 4 and register at hack.campus.edu before July 25. Cash prizes worth ₹2,50,000 to be won, plus internship fast-tracks with our sponsors.',
      category: 'Event',
      fileUrl: '',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      _id: nextIdFor(),
      adminId: facultyId,
      adminName: 'Dr. Priya Sharma',
      title: 'Library Hours Extended',
      content: 'The central library will now remain open until 2 AM during the mid-semester period (July 10 – July 25).\n\nPlease carry your student ID for entry after 10 PM. Group study rooms can be booked in advance through the library portal.',
      category: 'General',
      fileUrl: '',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
    {
      _id: nextIdFor(),
      adminId: facultyId,
      adminName: 'Dr. Priya Sharma',
      title: 'Guest Lecture: Industry 4.0 & Smart Manufacturing',
      content: 'We are hosting a guest lecture by Mr. Anil Mehta, CTO of Zenith Industries, on July 8 at 11 AM in the Main Auditorium.\n\nTopics include:\n• IoT in factory automation\n• Predictive maintenance with ML\n• Career paths in industrial automation\n\nOpen to all branches. Attendance counts towards extra-curricular credits.',
      category: 'Event',
      fileUrl: '',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
  );

  console.log('[seed] ✓ Presentation data loaded:');
  console.log(`        ${store.users.length} users (1 faculty + 1 primary student + ${otherStudents.length} others)`);
  console.log(`        ${store.batches.length} batches (CS-2024-A, EC-2023-A, CS-2024-B)`);
  console.log(`        ${store.tasks.length} tasks • ${store.attendance.length} attendance records`);
  console.log(`        ${store.notices.length} notices • ${store.notes.length} notes • ${store.timetable.length} timetable slots`);
  console.log('');
  console.log('        ── DEMO LOGINS ──');
  console.log('        Student:  student@atrium.app  /  student123');
  console.log('        Faculty:  faculty@atrium.app  /  Faculty@2026');
}

export { nextIdFor };