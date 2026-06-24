"use client";

import React, { useState, useEffect } from "react";
import { useAppData } from "@/context/AppDataContext";
import { Plus, Trash2, ShieldAlert, ShieldCheck, HelpCircle, X, Sparkles, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from "recharts";

export default function AttendancePage() {
  const {
    attendance,
    addSubject,
    deleteSubject,
    incrementPresent,
    incrementAbsent,
    decrementPresent,
    decrementAbsent
  } = useAppData();

  const [isMounted, setIsMounted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!newSubjectName.trim()) {
      setError("Subject name cannot be empty.");
      return;
    }

    addSubject(newSubjectName.trim());
    setNewSubjectName("");
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Remove "${name}" and all its attendance stats?`)) {
      deleteSubject(id);
    }
  };

  // Math Helpers for Goal Advisor
  const getStats = (present: number, absent: number) => {
    const total = present + absent;
    const percentage = total > 0 ? (present / total) * 100 : 0;
    
    let advice = "";
    let status: "safe" | "warning" | "neutral" = "neutral";
    
    if (total === 0) {
      advice = "No classes attended yet. Add records to compute margins.";
    } else if (percentage < 75) {
      // Calculate how many consecutive present classes needed to reach 75%
      // Formula: (present + x) / (total + x) >= 0.75 => x >= (0.75 * total - present) / 0.25 => x >= 3 * absent - present
      const needed = 3 * absent - present;
      advice = `Attend next ${needed} class${needed > 1 ? "es" : ""} in a row to reach 75% target.`;
      status = "warning";
    } else {
      // Calculate how many consecutive absent classes allowed to remain >= 75%
      // Formula: present / (total + y) >= 0.75 => total + y <= present / 0.75 => y <= (present / 0.75) - total
      const allowed = Math.floor(present / 0.75) - total;
      if (allowed === 0) {
        advice = "Attendance is exactly at 75%. You cannot miss the next class!";
      } else {
        advice = `You can safely miss the next ${allowed} class${allowed > 1 ? "es" : ""} and stay above 75%.`;
      }
      status = "safe";
    }

    return { percentage: Math.round(percentage), total, advice, status };
  };

  // Chart Data compilation
  const chartData = attendance.map((item) => {
    const { percentage } = getStats(item.present, item.absent);
    return {
      name: item.subject.length > 12 ? item.subject.slice(0, 10) + ".." : item.subject,
      percentage: percentage,
    };
  });

  return (
    <div className="space-y-6 pb-10">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-heading font-extrabold tracking-tight">Attendance Tracker</h2>
          <p className="text-xs text-muted-text">Monitor lecture presence and maintain target percentages</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 py-2.5 px-4 bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-semibold rounded-xl transition-all shadow-md shadow-primary/20 cursor-pointer active:scale-[0.98] self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Add Course</span>
        </button>
      </div>

      {/* Visual Analytics Chart */}
      {isMounted && chartData.length > 0 && (
        <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
          <h3 className="font-heading font-extrabold text-sm mb-6 flex items-center gap-2">
            <TrendingUp size={16} className="text-primary" />
            <span>Attendance Benchmarks (vs 75% Target)</span>
          </h3>

          <div className="h-64 w-full text-xs font-semibold select-none">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--color-muted-text)" tickLine={false} />
                <YAxis domain={[0, 100]} stroke="var(--color-muted-text)" tickLine={false} />
                <Tooltip
                  cursor={{ fill: "rgba(99, 102, 241, 0.05)" }}
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    color: "var(--foreground)"
                  }}
                />
                <ReferenceLine y={75} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: "75% Target", fill: "#f43f5e", position: "top", fontSize: 10 }} />
                <Bar dataKey="percentage" fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Attendance log cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {attendance.length > 0 ? (
          attendance.map((item) => {
            const { percentage, total, advice, status } = getStats(item.present, item.absent);
            
            return (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-card border border-border hover:border-indigo-500/20 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden group"
              >
                {/* Trash delete */}
                <button
                  onClick={() => handleDelete(item.id, item.subject)}
                  className="absolute right-4 top-4 p-1.5 rounded-lg text-muted-text hover:text-red-500 hover:bg-muted-bg/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  aria-label="Delete Course"
                >
                  <Trash2 size={13} />
                </button>

                {/* Course & percent indicator */}
                <div>
                  <span className="text-[10px] text-muted-text uppercase font-bold tracking-wider">Attendance Log</span>
                  <div className="flex items-baseline justify-between mt-1 mr-6">
                    <h3 className="font-heading font-extrabold text-base truncate pr-2">{item.subject}</h3>
                    <span className={`text-xl font-black ${
                      percentage >= 75 ? "text-emerald-500" : "text-red-500"
                    }`}>
                      {percentage}%
                    </span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full bg-muted-bg rounded-full h-2 mt-3">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        percentage >= 75 ? "bg-emerald-500" : "bg-red-500"
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>

                {/* Counter controls */}
                <div className="grid grid-cols-2 gap-4 my-5 select-none">
                  {/* Present Control */}
                  <div className="p-3 bg-muted-bg/30 border border-border/80 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-muted-text uppercase block font-semibold">Attended</span>
                      <span className="text-base font-bold text-foreground">{item.present}</span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => decrementPresent(item.id)}
                        className="w-7 h-7 rounded-lg bg-card hover:bg-border text-foreground border border-border flex items-center justify-center font-bold text-sm cursor-pointer"
                      >
                        -
                      </button>
                      <button
                        onClick={() => incrementPresent(item.id)}
                        className="w-7 h-7 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 flex items-center justify-center font-bold text-sm cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Absent Control */}
                  <div className="p-3 bg-muted-bg/30 border border-border/80 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-muted-text uppercase block font-semibold">Missed</span>
                      <span className="text-base font-bold text-foreground">{item.absent}</span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => decrementAbsent(item.id)}
                        className="w-7 h-7 rounded-lg bg-card hover:bg-border text-foreground border border-border flex items-center justify-center font-bold text-sm cursor-pointer"
                      >
                        -
                      </button>
                      <button
                        onClick={() => incrementAbsent(item.id)}
                        className="w-7 h-7 rounded-lg bg-card hover:bg-border text-foreground border border-border flex items-center justify-center font-bold text-sm cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Goal advisor text */}
                <div className={`p-3 rounded-xl flex items-center gap-2.5 text-xs font-semibold ${
                  status === "safe"
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : status === "warning"
                      ? "bg-red-500/10 text-red-600 dark:text-red-400"
                      : "bg-muted-bg text-muted-text"
                }`}>
                  {status === "safe" ? (
                    <ShieldCheck size={14} className="flex-shrink-0" />
                  ) : status === "warning" ? (
                    <ShieldAlert size={14} className="flex-shrink-0" />
                  ) : (
                    <HelpCircle size={14} className="flex-shrink-0" />
                  )}
                  <p className="leading-snug">{advice}</p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full text-center py-16 bg-card border border-border border-dashed rounded-3xl">
            <Sparkles className="mx-auto text-muted-text/50 mb-3" size={32} />
            <p className="text-sm font-semibold text-muted-text">No courses tracked yet</p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="mt-3 text-xs text-primary font-bold hover:underline cursor-pointer"
            >
              Add your first course
            </button>
          </div>
        )}
      </div>

      {/* Add Subject Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-[20%] max-w-md mx-auto bg-card border border-border rounded-3xl p-6 shadow-2xl z-50 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-6 pb-2 border-b border-border">
                <h3 className="font-heading font-extrabold text-lg">Track New Course</h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg bg-muted-bg text-muted-text hover:text-foreground cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                  <ShieldAlert size={14} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleAddSubject} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Course Name</label>
                  <input
                    type="text"
                    value={newSubjectName}
                    onChange={(e) => setNewSubjectName(e.target.value)}
                    placeholder="e.g. Design & Analysis of Algorithms"
                    className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                    required
                  />
                </div>

                <div className="flex gap-3 justify-end pt-4 border-t border-border mt-6">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-border hover:bg-muted-bg text-sm font-semibold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-semibold transition-all cursor-pointer"
                  >
                    Start Tracking
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
