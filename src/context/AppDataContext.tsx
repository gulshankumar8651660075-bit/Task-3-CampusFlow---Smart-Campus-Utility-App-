"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  ClassItem,
  TaskItem,
  AttendanceItem,
  NoticeItem,
  NoteItem,
  GPACourse,
  ExpenseItem,
  ExamItem,
  defaultClasses,
  defaultTasks,
  defaultAttendance,
  defaultNotices,
  defaultNotes,
  defaultGPACourses,
  defaultExpenses,
  defaultExams
} from "@/utils/mockData";

interface AppDataContextType {
  classes: ClassItem[];
  tasks: TaskItem[];
  attendance: AttendanceItem[];
  notices: NoticeItem[];
  notes: NoteItem[];
  gpaCourses: GPACourse[];
  expenses: ExpenseItem[];
  exams: ExamItem[];

  // Classes
  addClass: (cls: Omit<ClassItem, "id">) => void;
  updateClass: (id: string, cls: Partial<ClassItem>) => void;
  deleteClass: (id: string) => void;

  // Tasks
  addTask: (task: Omit<TaskItem, "id" | "status">) => void;
  updateTask: (id: string, task: Partial<TaskItem>) => void;
  deleteTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;

  // Attendance
  addSubject: (name: string) => void;
  deleteSubject: (id: string) => void;
  incrementPresent: (id: string) => void;
  incrementAbsent: (id: string) => void;
  decrementPresent: (id: string) => void;
  decrementAbsent: (id: string) => void;

  // Notices
  addNotice: (notice: Omit<NoticeItem, "id" | "date" | "pinned" | "author">, author: string) => void;
  deleteNotice: (id: string) => void;
  togglePinNotice: (id: string) => void;

  // Notes
  addNote: (note: Omit<NoteItem, "id" | "updatedAt">) => void;
  updateNote: (id: string, note: Partial<NoteItem>) => void;
  deleteNote: (id: string) => void;

  // GPA
  addGPACourse: (course: Omit<GPACourse, "id">) => void;
  deleteGPACourse: (id: string) => void;
  updateGPACourse: (id: string, course: Partial<GPACourse>) => void;

  // Expenses
  addExpense: (expense: Omit<ExpenseItem, "id" | "date">) => void;
  deleteExpense: (id: string) => void;

  // Exams
  addExam: (exam: Omit<ExamItem, "id">) => void;
  updateExam: (id: string, exam: Partial<ExamItem>) => void;
  deleteExam: (id: string) => void;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [attendance, setAttendance] = useState<AttendanceItem[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [gpaCourses, setGpaCourses] = useState<GPACourse[]>([]);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [exams, setExams] = useState<ExamItem[]>([]);

  // Load state on mount
  useEffect(() => {
    const loadData = <T,>(key: string, defaultData: T[]): T[] => {
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (e) {
          console.error(`Failed to parse data for ${key}`, e);
        }
      }
      return defaultData;
    };

    setClasses(loadData("campus_classes", defaultClasses));
    setTasks(loadData("campus_tasks", defaultTasks));
    setAttendance(loadData("campus_attendance", defaultAttendance));
    setNotices(loadData("campus_notices", defaultNotices));
    setNotes(loadData("campus_notes", defaultNotes));
    setGpaCourses(loadData("campus_gpa_courses", defaultGPACourses));
    setExpenses(loadData("campus_expenses", defaultExpenses));
    setExams(loadData("campus_exams", defaultExams));
  }, []);

  // Save state helpers
  const save = <T,>(key: string, data: T[]) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // Classes CRUD
  const addClass = (cls: Omit<ClassItem, "id">) => {
    const newCls = { ...cls, id: "c_" + Date.now() };
    const updated = [...classes, newCls];
    setClasses(updated);
    save("campus_classes", updated);
  };
  const updateClass = (id: string, updatedCls: Partial<ClassItem>) => {
    const updated = classes.map((c) => (c.id === id ? { ...c, ...updatedCls } : c));
    setClasses(updated);
    save("campus_classes", updated);
  };
  const deleteClass = (id: string) => {
    const updated = classes.filter((c) => c.id !== id);
    setClasses(updated);
    save("campus_classes", updated);
  };

  // Tasks CRUD
  const addTask = (task: Omit<TaskItem, "id" | "status">) => {
    const newTask: TaskItem = {
      ...task,
      id: "t_" + Date.now(),
      status: "pending",
    };
    const updated = [...tasks, newTask];
    setTasks(updated);
    save("campus_tasks", updated);
  };
  const updateTask = (id: string, updatedFields: Partial<TaskItem>) => {
    const updated = tasks.map((t) => (t.id === id ? { ...t, ...updatedFields } : t));
    setTasks(updated);
    save("campus_tasks", updated);
  };
  const deleteTask = (id: string) => {
    const updated = tasks.filter((t) => t.id !== id);
    setTasks(updated);
    save("campus_tasks", updated);
  };
  const toggleTaskStatus = (id: string) => {
    let triggeredConfetti = false;
    const updated = tasks.map((t) => {
      if (t.id === id) {
        const nextStatus: "pending" | "completed" = t.status === "pending" ? "completed" : "pending";
        if (nextStatus === "completed") {
          triggeredConfetti = true;
        }
        return { ...t, status: nextStatus };
      }
      return t;
    });
    setTasks(updated);
    save("campus_tasks", updated);

    if (triggeredConfetti) {
      // Trigger canvas-confetti
      import("canvas-confetti").then((confetti) => {
        confetti.default({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      });
    }
  };

  // Attendance CRUD
  const addSubject = (name: string) => {
    const newSubject: AttendanceItem = {
      id: "a_" + Date.now(),
      subject: name,
      present: 0,
      absent: 0,
    };
    const updated = [...attendance, newSubject];
    setAttendance(updated);
    save("campus_attendance", updated);
  };
  const deleteSubject = (id: string) => {
    const updated = attendance.filter((a) => a.id !== id);
    setAttendance(updated);
    save("campus_attendance", updated);
  };
  const incrementPresent = (id: string) => {
    const updated = attendance.map((a) => (a.id === id ? { ...a, present: a.present + 1 } : a));
    setAttendance(updated);
    save("campus_attendance", updated);
  };
  const incrementAbsent = (id: string) => {
    const updated = attendance.map((a) => (a.id === id ? { ...a, absent: a.absent + 1 } : a));
    setAttendance(updated);
    save("campus_attendance", updated);
  };
  const decrementPresent = (id: string) => {
    const updated = attendance.map((a) => (a.id === id ? { ...a, present: Math.max(0, a.present - 1) } : a));
    setAttendance(updated);
    save("campus_attendance", updated);
  };
  const decrementAbsent = (id: string) => {
    const updated = attendance.map((a) => (a.id === id ? { ...a, absent: Math.max(0, a.absent - 1) } : a));
    setAttendance(updated);
    save("campus_attendance", updated);
  };

  // Notices CRUD
  const addNotice = (notice: Omit<NoticeItem, "id" | "date" | "pinned" | "author">, author: string) => {
    const newNotice: NoticeItem = {
      ...notice,
      id: "n_" + Date.now(),
      date: new Date().toISOString(),
      pinned: false,
      author,
    };
    const updated = [newNotice, ...notices];
    setNotices(updated);
    save("campus_notices", updated);
  };
  const deleteNotice = (id: string) => {
    const updated = notices.filter((n) => n.id !== id);
    setNotices(updated);
    save("campus_notices", updated);
  };
  const togglePinNotice = (id: string) => {
    const updated = notices.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n));
    setNotices(updated);
    save("campus_notices", updated);
  };

  // Notes CRUD
  const addNote = (note: Omit<NoteItem, "id" | "updatedAt">) => {
    const newNote: NoteItem = {
      ...note,
      id: "no_" + Date.now(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [newNote, ...notes];
    setNotes(updated);
    save("campus_notes", updated);
  };
  const updateNote = (id: string, updatedFields: Partial<NoteItem>) => {
    const updated = notes.map((n) =>
      n.id === id ? { ...n, ...updatedFields, updatedAt: new Date().toISOString() } : n
    );
    setNotes(updated);
    save("campus_notes", updated);
  };
  const deleteNote = (id: string) => {
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    save("campus_notes", updated);
  };

  // GPA CRUD
  const addGPACourse = (course: Omit<GPACourse, "id">) => {
    const newCourse = { ...course, id: "g_" + Date.now() };
    const updated = [...gpaCourses, newCourse];
    setGpaCourses(updated);
    save("campus_gpa_courses", updated);
  };
  const deleteGPACourse = (id: string) => {
    const updated = gpaCourses.filter((c) => c.id !== id);
    setGpaCourses(updated);
    save("campus_gpa_courses", updated);
  };
  const updateGPACourse = (id: string, updatedFields: Partial<GPACourse>) => {
    const updated = gpaCourses.map((c) => (c.id === id ? { ...c, ...updatedFields } : c));
    setGpaCourses(updated);
    save("campus_gpa_courses", updated);
  };

  // Expenses CRUD
  const addExpense = (expense: Omit<ExpenseItem, "id" | "date">) => {
    const newExpense: ExpenseItem = {
      ...expense,
      id: "e_" + Date.now(),
      date: new Date().toISOString().split("T")[0],
    };
    const updated = [newExpense, ...expenses];
    setExpenses(updated);
    save("campus_expenses", updated);
  };
  const deleteExpense = (id: string) => {
    const updated = expenses.filter((e) => e.id !== id);
    setExpenses(updated);
    save("campus_expenses", updated);
  };

  // Exams CRUD
  const addExam = (exam: Omit<ExamItem, "id">) => {
    const newExam = { ...exam, id: "ex_" + Date.now() };
    const updated = [...exams, newExam];
    setExams(updated);
    save("campus_exams", updated);
  };
  const updateExam = (id: string, updatedFields: Partial<ExamItem>) => {
    const updated = exams.map((ex) => (ex.id === id ? { ...ex, ...updatedFields } : ex));
    setExams(updated);
    save("campus_exams", updated);
  };
  const deleteExam = (id: string) => {
    const updated = exams.filter((ex) => ex.id !== id);
    setExams(updated);
    save("campus_exams", updated);
  };

  return (
    <AppDataContext.Provider
      value={{
        classes,
        tasks,
        attendance,
        notices,
        notes,
        gpaCourses,
        expenses,
        exams,
        addClass,
        updateClass,
        deleteClass,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskStatus,
        addSubject,
        deleteSubject,
        incrementPresent,
        incrementAbsent,
        decrementPresent,
        decrementAbsent,
        addNotice,
        deleteNotice,
        togglePinNotice,
        addNote,
        updateNote,
        deleteNote,
        addGPACourse,
        deleteGPACourse,
        updateGPACourse,
        addExpense,
        deleteExpense,
        addExam,
        updateExam,
        deleteExam,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error("useAppData must be used within an AppDataProvider");
  }
  return context;
}
