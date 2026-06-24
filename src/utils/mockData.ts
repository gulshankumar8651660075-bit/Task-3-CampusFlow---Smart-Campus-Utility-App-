export interface ClassItem {
  id: string;
  subject: string;
  room: string;
  teacher: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string; // "HH:MM"
  endTime: string;   // "HH:MM"
  color: string;     // tailwind color class
}

export interface TaskItem {
  id: string;
  title: string;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'completed';
  description: string;
  category: string;
}

export interface AttendanceItem {
  id: string;
  subject: string;
  present: number;
  absent: number;
}

export interface NoticeItem {
  id: string;
  title: string;
  content: string;
  category: 'academic' | 'events' | 'exams' | 'placement' | 'general';
  date: string; // ISO or date string
  pinned: boolean;
  author: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  subject: string;
  updatedAt: string;
}

export interface GPACourse {
  id: string;
  name: string;
  credits: number;
  grade: string;
  semester: number;
}

export interface ExpenseItem {
  id: string;
  title: string;
  amount: number;
  category: 'food' | 'books' | 'travel' | 'leisure' | 'other';
  date: string;
}

export interface ExamItem {
  id: string;
  subject: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:MM"
  syllabus: string;
  room: string;
}

export interface UserProfile {
  name: string;
  rollNo: string;
  branch: string;
  semester: number;
  avatar: string; // avatar key or base64 or URL
  email: string;
}

export const defaultClasses: ClassItem[] = [
  { id: 'c1', subject: 'Data Structures', room: 'Room 201', teacher: 'Dr. A. Sharma', day: 'Monday', startTime: '09:00', endTime: '10:30', color: 'emerald' },
  { id: 'c2', subject: 'Web Development', room: 'Lab 3', teacher: 'Prof. S. Verma', day: 'Monday', startTime: '11:00', endTime: '12:30', color: 'blue' },
  { id: 'c3', subject: 'DBMS', room: 'Room 105', teacher: 'Dr. R. Sen', day: 'Monday', startTime: '13:00', endTime: '14:30', color: 'purple' },
  { id: 'c4', subject: 'Software Engineering', room: 'Room 202', teacher: 'Prof. K. Gupta', day: 'Monday', startTime: '15:00', endTime: '16:30', color: 'amber' },
  
  { id: 'c5', subject: 'Web Development', room: 'Lab 3', teacher: 'Prof. S. Verma', day: 'Wednesday', startTime: '11:00', endTime: '12:30', color: 'blue' },
  { id: 'c6', subject: 'Data Structures', room: 'Room 201', teacher: 'Dr. A. Sharma', day: 'Wednesday', startTime: '09:00', endTime: '10:30', color: 'emerald' },
  { id: 'c7', subject: 'DBMS', room: 'Room 105', teacher: 'Dr. R. Sen', day: 'Thursday', startTime: '13:00', endTime: '14:30', color: 'purple' },
  { id: 'c8', subject: 'Software Engineering', room: 'Room 202', teacher: 'Prof. K. Gupta', day: 'Friday', startTime: '15:00', endTime: '16:30', color: 'amber' },
];

export const defaultTasks: TaskItem[] = [
  { id: 't1', title: 'DBMS Assignment', dueDate: '2026-06-27', priority: 'high', status: 'pending', description: 'Complete the normalized database schema diagram and upload the PDF file.', category: 'DBMS' },
  { id: 't2', title: 'Web Project', dueDate: '2026-07-02', priority: 'high', status: 'pending', description: 'Create responsive UI pages for the Next.js application using Tailwind CSS.', category: 'Web Dev' },
  { id: 't3', title: 'Lab Record', dueDate: '2026-06-30', priority: 'medium', status: 'pending', description: 'Write down binary search tree traversals programs in the lab journal.', category: 'Data Structures' },
  { id: 't4', title: 'Read Chapter 4 SE', dueDate: '2026-06-25', priority: 'low', status: 'completed', description: 'Review agile development methodologies and Scrum framework details.', category: 'Software Eng' },
];

export const defaultAttendance: AttendanceItem[] = [
  { id: 'a1', subject: 'Data Structures', present: 17, absent: 3 }, // 85%
  { id: 'a2', subject: 'Web Development', present: 15, absent: 5 }, // 75%
  { id: 'a3', subject: 'DBMS', present: 19, absent: 1 },         // 95%
  { id: 'a4', subject: 'Software Engineering', present: 12, absent: 6 }, // 66.6%
];

export const defaultNotices: NoticeItem[] = [
  { id: 'n1', title: 'Internal Hackathon Registration Open', content: 'The registrations for the Annual Internal Hackathon are now open. Team size: 2-4 members. Submit your abstracts by July 5th, 2026. Cash prizes worth $1000 to be won!', category: 'events', date: '2026-06-24T09:00:00.000Z', pinned: true, author: 'Dean Academics' },
  { id: 'n2', title: 'Department Meeting on Friday', content: 'There will be a brief meeting for all 4th-semester students on Friday at 3:00 PM in the auditorium to discuss the summer internships process and project submissions.', category: 'academic', date: '2026-06-23T14:30:00.000Z', pinned: false, author: 'HOD, CSE Dept' },
  { id: 'n3', title: 'End Semester Exam Timetable Released', content: 'The final timetable for the End Semester Examinations starting from July 15th, 2026 has been uploaded to the university portal. Please verify dates and report discrepancies.', category: 'exams', date: '2026-06-22T10:00:00.000Z', pinned: true, author: 'Controller of Exams' },
];

export const defaultNotes: NoteItem[] = [
  { id: 'no1', title: 'Web Dev Cheatsheet', content: '# Web Development Study Guide\n\n### React Key Concepts\n- **Hooks**: useState, useEffect, useContext, useMemo, useCallback.\n- **Routing**: Next.js app router uses file-system based routing.\n\n### Tailwind CSS Grid\n```html\n<div class="grid grid-cols-1 md:grid-cols-3 gap-4">\n  <div>Item 1</div>\n  <div>Item 2</div>\n  <div>Item 3</div>\n</div>\n```', subject: 'Web Development', updatedAt: '2026-06-24T09:45:00.000Z' },
  { id: 'no2', title: 'BST Traversals', content: '# Binary Search Tree (BST)\n\nA binary search tree is a node-based binary tree data structure which has these properties:\n- The left subtree of a node contains only nodes with keys lesser than the node\'s key.\n- The right subtree of a node contains only nodes with keys greater than the node\'s key.\n\n### Traversals:\n1. **In-order**: Left, Root, Right (produces sorted keys)\n2. **Pre-order**: Root, Left, Right\n3. **Post-order**: Left, Right, Root', subject: 'Data Structures', updatedAt: '2026-06-23T11:00:00.000Z' }
];

export const defaultGPACourses: GPACourse[] = [
  { id: 'g1', name: 'Data Structures', credits: 4, grade: 'A+', semester: 3 },
  { id: 'g2', name: 'Web Development Lab', credits: 2, grade: 'O', semester: 3 },
  { id: 'g3', name: 'Database Management Systems', credits: 4, grade: 'A', semester: 3 },
  { id: 'g4', name: 'Discrete Mathematics', credits: 3, grade: 'B+', semester: 3 },
  { id: 'g5', name: 'Digital Logic Design', credits: 3, grade: 'A', semester: 3 },
];

export const defaultExpenses: ExpenseItem[] = [
  { id: 'e1', title: 'Cafeteria Lunch', amount: 150, category: 'food', date: '2026-06-24' },
  { id: 'e2', title: 'DSA Textbook', amount: 450, category: 'books', date: '2026-06-22' },
  { id: 'e3', title: 'Bus Pass Metro', amount: 800, category: 'travel', date: '2026-06-20' },
  { id: 'e4', title: 'Movie Ticket & Popcorn', amount: 350, category: 'leisure', date: '2026-06-19' },
  { id: 'e5', title: 'Notebooks and Pens', amount: 120, category: 'books', date: '2026-06-18' },
];

export const defaultExams: ExamItem[] = [
  { id: 'ex1', subject: 'Data Structures Theory', date: '2026-07-15', time: '10:00', syllabus: 'Trees, Graphs, Hashing, Heaps, and Sorting Algorithms.', room: 'LH-101' },
  { id: 'ex2', subject: 'Database Systems Exam', date: '2026-07-18', time: '14:00', syllabus: 'Normalization (1NF-BCNF), SQL Queries, Transactions & Locking.', room: 'LH-203' },
  { id: 'ex3', subject: 'Web Technology Lab Exam', date: '2026-07-22', time: '09:00', syllabus: 'React Components, API integrations, Tailwind styling, and JS DOM manipulation.', room: 'Lab-4' },
];

export const defaultProfile: UserProfile = {
  name: 'Rohan Sharma',
  rollNo: 'CSE-2024-089',
  branch: 'Computer Science & Engineering',
  semester: 4,
  avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=256',
  email: 'rohan.sharma@campus.edu'
};
