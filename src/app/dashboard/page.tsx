"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import {
  Calendar,
  CheckSquare,
  Megaphone,
  PieChart,
  GraduationCap,
  Clock,
  MapPin,
  User,
  ArrowRight,
  TrendingUp,
  Wallet,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function DashboardHome() {
  const { user } = useAuth();
  const { classes, tasks, attendance, notices, gpaCourses, toggleTaskStatus } = useAppData();
  const [greeting, setGreeting] = useState("Welcome");
  const [todayDay, setTodayDay] = useState<string>("Monday");

  // Determine current day of week and greeting message
  useEffect(() => {
    const hr = new Date().getHours();
    if (hr < 12) setGreeting("Good morning");
    else if (hr < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");

    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const currentDay = days[new Date().getDay()];
    // If Sunday, default to Monday for demo content visibility
    setTodayDay(currentDay === "Sunday" ? "Monday" : currentDay);
  }, []);

  if (!user) return null;

  const isStudent = user.role === "student";

  // Dashboard Stats Calculations
  // 1. Attendance Overall
  const totalPresent = attendance.reduce((sum, item) => sum + item.present, 0);
  const totalAbsent = attendance.reduce((sum, item) => sum + item.absent, 0);
  const totalClasses = totalPresent + totalAbsent;
  const overallAttendance = totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 0;

  // 2. Pending Tasks
  const pendingTasks = tasks.filter((t) => t.status === "pending");
  const completedTasks = tasks.filter((t) => t.status === "completed");

  // 3. GPA Progress
  const gradePoints: { [key: string]: number } = {
    O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, P: 4, F: 0
  };
  const totalCredits = gpaCourses.reduce((sum, c) => sum + c.credits, 0);
  const totalPoints = gpaCourses.reduce((sum, c) => sum + c.credits * (gradePoints[c.grade] ?? 0), 0);
  const cgpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : "0.00";

  // 4. Today's Classes schedule
  const todayClasses = classes
    .filter((c) => c.day === todayDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Determine ongoing class (mock logic for demo uses 9 AM to 5 PM window)
  const getOngoingClass = () => {
    const now = new Date();
    const currentHourMin = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    
    // For demo: if outside class hours or no matches, return first class of today as next up
    const active = todayClasses.find(c => currentHourMin >= c.startTime && currentHourMin <= c.endTime);
    if (active) return { class: active, status: "Ongoing" };
    
    const next = todayClasses.find(c => c.startTime > currentHourMin);
    if (next) return { class: next, status: "Up Next" };
    
    if (todayClasses.length > 0) return { class: todayClasses[0], status: "Next Class" };
    return null;
  };

  const currentClassStatus = getOngoingClass();

  // Notices
  const recentNotices = notices.slice(0, 3);

  // Animations variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-10"
    >
      {/* Welcome Banner */}
      <motion.div
        variants={cardVariants}
        className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-indigo-600/90 to-violet-600/90 dark:from-indigo-950/40 dark:to-purple-950/40 border border-indigo-500/20 shadow-xl relative overflow-hidden text-white"
      >
        <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-3xl font-heading font-extrabold tracking-tight">
              {greeting}, {user.profile.name}!
            </h2>
            <p className="text-indigo-100 dark:text-indigo-200 text-sm max-w-lg">
              {isStudent 
                ? "You have completed " + completedTasks.length + " tasks this semester. Keep going to stay ahead of exams!" 
                : "Manage campus announcements and notifications efficiently."
              }
            </p>
          </div>
          
          <div className="flex gap-4">
            {isStudent && (
              <div className="bg-white/10 dark:bg-white/5 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/10 text-center">
                <span className="text-[10px] text-indigo-200 uppercase tracking-wider block">SGPA Tracker</span>
                <span className="text-2xl font-black">{cgpa}</span>
              </div>
            )}
            <div className="bg-white/10 dark:bg-white/5 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/10 text-center">
              <span className="text-[10px] text-indigo-200 uppercase tracking-wider block">Today</span>
              <span className="text-sm font-bold flex items-center gap-1 mt-1 justify-center">
                <Calendar size={14} />
                {todayDay.slice(0, 3)}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* KPI Stats Grid */}
      {isStudent && (
        <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* KPI: Attendance */}
          <motion.div variants={cardVariants} className="p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col justify-between group hover:border-indigo-500/40 transition-colors">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-muted-text">Attendance Health</span>
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-500">
                <PieChart size={18} />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-3xl font-black tracking-tight">{overallAttendance}%</span>
                <span className="text-xs text-muted-text">overall</span>
              </div>
              <div className="w-full bg-muted-bg rounded-full h-1.5 mb-2">
                <div 
                  className={`h-1.5 rounded-full transition-all duration-500 ${overallAttendance >= 75 ? "bg-emerald-500" : "bg-red-500"}`} 
                  style={{ width: `${overallAttendance}%` }}
                />
              </div>
              <p className="text-[11px] text-muted-text flex items-center gap-1">
                {overallAttendance >= 75 ? (
                  <>
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block" />
                    <span className="text-emerald-500 font-medium">Safe boundary (Above 75%)</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle size={12} className="text-red-500" />
                    <span className="text-red-500 font-medium">Below attendance target!</span>
                  </>
                )}
              </p>
            </div>
          </motion.div>

          {/* KPI: Tasks Due */}
          <motion.div variants={cardVariants} className="p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col justify-between group hover:border-emerald-500/40 transition-colors">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-muted-text">Assignments Pending</span>
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
                <CheckSquare size={18} />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-3xl font-black tracking-tight">{pendingTasks.length}</span>
                <span className="text-xs text-muted-text">tasks left</span>
              </div>
              <p className="text-xs text-muted-text">
                {pendingTasks.filter(t => t.priority === "high").length} high priority assignments.
              </p>
            </div>
          </motion.div>

          {/* KPI: Focus sessions / GPA */}
          <motion.div variants={cardVariants} className="p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col justify-between group hover:border-amber-500/40 transition-colors">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-muted-text">Academic CGPA</span>
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500">
                <GraduationCap size={18} />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-3xl font-black tracking-tight">{cgpa}</span>
                <span className="text-xs text-muted-text">/ 10.0</span>
              </div>
              <p className="text-xs text-muted-text flex items-center gap-1">
                <TrendingUp size={12} className="text-emerald-500" />
                <span>Computed across {gpaCourses.length} courses</span>
              </p>
            </div>
          </motion.div>

          {/* KPI: Today's Classes count */}
          <motion.div variants={cardVariants} className="p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col justify-between group hover:border-blue-500/40 transition-colors">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-muted-text">Classes Scheduled</span>
              <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500">
                <Clock size={18} />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-3xl font-black tracking-tight">{todayClasses.length}</span>
                <span className="text-xs text-muted-text">sessions today</span>
              </div>
              <p className="text-xs text-muted-text">
                {todayClasses.length > 0 ? "First class begins at " + todayClasses[0].startTime : "No lectures today"}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Primary Dashboard Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Schedule & Active Classes */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Active Class Highlight Panel */}
          {isStudent && currentClassStatus && (
            <motion.div
              variants={cardVariants}
              className="p-5 rounded-2xl bg-card border border-border shadow-sm"
            >
              <div className="flex items-center justify-between mb-4 border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-red-500">
                    {currentClassStatus.status}
                  </span>
                </div>
                <span className="text-xs text-muted-text flex items-center gap-1 font-medium">
                  <Clock size={12} />
                  {currentClassStatus.class.startTime} - {currentClassStatus.class.endTime}
                </span>
              </div>

              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-heading font-extrabold text-lg mb-1">{currentClassStatus.class.subject}</h3>
                  <p className="text-xs text-muted-text font-medium flex items-center gap-1">
                    <User size={12} />
                    {currentClassStatus.class.teacher}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs bg-muted-bg text-foreground font-semibold px-3 py-1.5 rounded-xl border border-border">
                  <MapPin size={12} className="text-primary" />
                  <span>{currentClassStatus.class.room}</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Today's Schedule Card */}
          {isStudent && (
            <motion.div variants={cardVariants} className="p-6 rounded-2xl bg-card border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-heading font-extrabold text-base">Today's Schedule</h3>
                  <p className="text-xs text-muted-text mt-0.5">Your timeline for {todayDay}</p>
                </div>
                <Link href="/dashboard/timetable" className="text-xs text-primary font-semibold hover:underline flex items-center gap-1 cursor-pointer">
                  <span>Full Timetable</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              {todayClasses.length > 0 ? (
                <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-border">
                  {todayClasses.map((cls) => (
                    <div key={cls.id} className="flex gap-4 relative pl-8">
                      {/* Timeline dot */}
                      <div className="absolute left-1.5 top-2.5 w-3 h-3 rounded-full bg-border border-2 border-card ring-4 ring-muted-bg/10 z-10" />
                      
                      <div className="flex-1 bg-muted-bg/30 border border-border/60 hover:border-primary/20 transition-all rounded-xl p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                        <div>
                          <span className="text-[10px] font-semibold text-primary uppercase tracking-wider block mb-1">
                            {cls.startTime} - {cls.endTime}
                          </span>
                          <h4 className="text-sm font-bold text-foreground">{cls.subject}</h4>
                          <span className="text-xs text-muted-text font-medium block sm:inline">{cls.teacher}</span>
                        </div>
                        <div className="text-xs bg-card border border-border/80 px-3 py-1 rounded-lg self-start sm:self-center font-medium flex items-center gap-1">
                          <MapPin size={11} className="text-muted-text" />
                          <span>{cls.room}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10">
                  <p className="text-sm text-muted-text">No lectures scheduled for today. Rest up!</p>
                </div>
              )}
            </motion.div>
          )}

          {/* Admin panel quick stats */}
          {!isStudent && (
            <motion.div variants={cardVariants} className="p-6 rounded-2xl bg-card border border-border shadow-sm space-y-4">
              <h3 className="font-heading font-extrabold text-base">Campus Administration</h3>
              <p className="text-xs text-muted-text">Quick metrics for administrative users</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-muted-bg/30 border border-border rounded-xl">
                  <span className="text-2xl font-black block">{notices.length}</span>
                  <span className="text-xs text-muted-text">Total Announcements</span>
                </div>
                <div className="p-4 bg-muted-bg/30 border border-border rounded-xl">
                  <span className="text-2xl font-black block">{classes.length}</span>
                  <span className="text-xs text-muted-text">Lectures Scheduled</span>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Column: Notices & Tasks Checklist */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Quick Tasks Checklist Card */}
          {isStudent && (
            <motion.div variants={cardVariants} className="p-6 rounded-2xl bg-card border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-heading font-extrabold text-base">Assignments Due</h3>
                  <p className="text-xs text-muted-text mt-0.5">Mark complete to clear schedule</p>
                </div>
                <Link href="/dashboard/tasks" className="text-xs text-primary font-semibold hover:underline flex items-center gap-1 cursor-pointer">
                  <span>View All</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              {pendingTasks.length > 0 ? (
                <div className="space-y-3">
                  {pendingTasks.slice(0, 4).map((task) => (
                    <div
                      key={task.id}
                      className="flex items-start gap-3 p-3.5 rounded-xl border border-border hover:bg-muted-bg/20 transition-all select-none"
                    >
                      <button
                        onClick={() => toggleTaskStatus(task.id)}
                        className="mt-0.5 text-muted-text hover:text-primary transition-colors cursor-pointer"
                      >
                        <div className="w-5 h-5 rounded-md border-2 border-border hover:border-primary flex items-center justify-center">
                          {task.status === "completed" && <CheckCircle2 size={12} className="text-primary" />}
                        </div>
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate leading-snug">{task.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                            task.priority === "high" 
                              ? "bg-red-500/10 text-red-500" 
                              : task.priority === "medium" 
                                ? "bg-amber-500/10 text-amber-500" 
                                : "bg-blue-500/10 text-blue-500"
                          }`}>
                            {task.priority}
                          </span>
                          <span className="text-[10px] text-muted-text">Due: {task.dueDate}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 bg-muted-bg/10 rounded-xl border border-dashed border-border">
                  <CheckCircle2 className="mx-auto text-emerald-500 mb-2" size={24} />
                  <p className="text-xs text-muted-text font-medium">All assignments submitted!</p>
                </div>
              )}
            </motion.div>
          )}

          {/* Recent Notices Card */}
          <motion.div variants={cardVariants} className="p-6 rounded-2xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-heading font-extrabold text-base">Campus Notices</h3>
                <p className="text-xs text-muted-text mt-0.5">Important updates and dates</p>
              </div>
              <Link href="/dashboard/notices" className="text-xs text-primary font-semibold hover:underline flex items-center gap-1 cursor-pointer">
                <span>View All</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="space-y-4">
              {recentNotices.map((notice) => (
                <div
                  key={notice.id}
                  className="p-4 rounded-xl bg-muted-bg/30 border border-border/80 hover:bg-muted-bg/60 transition-all flex gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Megaphone size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-primary uppercase font-bold tracking-wider">{notice.category}</span>
                      <span className="text-[9px] text-muted-text">{new Date(notice.date).toLocaleDateString()}</span>
                    </div>
                    <h4 className="text-sm font-semibold truncate mt-1 leading-snug">{notice.title}</h4>
                    <p className="text-xs text-muted-text line-clamp-2 mt-1 leading-relaxed">{notice.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

      </div>
    </motion.div>
  );
}
