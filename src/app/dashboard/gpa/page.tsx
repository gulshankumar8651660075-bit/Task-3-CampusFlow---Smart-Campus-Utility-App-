"use client";

import React, { useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { Plus, Trash2, GraduationCap, Sparkles, X, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const GRADES = [
  { grade: "O", points: 10, desc: "Outstanding" },
  { grade: "A+", points: 9, desc: "Excellent" },
  { grade: "A", points: 8, desc: "Very Good" },
  { grade: "B+", points: 7, desc: "Good" },
  { grade: "B", points: 6, desc: "Above Average" },
  { grade: "C", points: 5, desc: "Average" },
  { grade: "P", points: 4, desc: "Pass" },
  { grade: "F", points: 0, desc: "Fail" },
];

export default function GPACalculatorPage() {
  const { gpaCourses, addGPACourse, deleteGPACourse } = useAppData();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [credits, setCredits] = useState<number>(3);
  const [grade, setGrade] = useState("A");
  const [semester, setSemester] = useState<number>(4);
  const [error, setError] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please provide a course/subject name.");
      return;
    }

    addGPACourse({
      name: name.trim(),
      credits,
      grade,
      semester,
    });

    setName("");
    setCredits(3);
    setGrade("A");
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, courseName: string) => {
    if (confirm(`Remove "${courseName}" from GPA calculation?`)) {
      deleteGPACourse(id);
    }
  };

  // GPA Math
  const gradePointsMap = GRADES.reduce((acc, curr) => {
    acc[curr.grade] = curr.points;
    return acc;
  }, {} as { [key: string]: number });

  const totalCredits = gpaCourses.reduce((sum, c) => sum + c.credits, 0);
  const totalGradePoints = gpaCourses.reduce((sum, c) => sum + c.credits * (gradePointsMap[c.grade] ?? 0), 0);
  const cgpa = totalCredits > 0 ? (totalGradePoints / totalCredits).toFixed(2) : "0.00";

  // Determine CGPA rating text
  const getRating = (gpa: number) => {
    if (gpa >= 9.0) return { label: "First Class Distinction (Outstanding)", color: "text-emerald-500" };
    if (gpa >= 7.5) return { label: "First Class Distinction", color: "text-indigo-500" };
    if (gpa >= 6.0) return { label: "First Class", color: "text-blue-500" };
    if (gpa >= 4.0) return { label: "Second Class", color: "text-amber-500" };
    return { label: "Needs Improvement", color: "text-red-500" };
  };

  const rating = getRating(parseFloat(cgpa));

  return (
    <div className="space-y-6 pb-10">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-heading font-extrabold tracking-tight">Academic Grade Calculator</h2>
          <p className="text-xs text-muted-text">Compute your credit-weighted SGPA and CGPA scores dynamically</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 py-2.5 px-4 bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-semibold rounded-xl transition-all shadow-md shadow-primary/20 cursor-pointer active:scale-[0.98] self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Add Course Grade</span>
        </button>
      </div>

      {/* GPA Progress Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* CGPA circular gauge card */}
        <div className="md:col-span-1 p-6 rounded-2xl bg-card border border-border flex flex-col items-center justify-center text-center shadow-sm select-none">
          <span className="text-[10px] text-muted-text uppercase font-bold tracking-wider mb-4">CGPA Progress</span>
          
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* SVG circle meter */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="64"
                stroke="var(--border)"
                strokeWidth="8"
                fill="transparent"
              />
              <motion.circle
                cx="72"
                cy="72"
                r="64"
                stroke="var(--primary)"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={402} // 2 * pi * r = 2 * 3.14159 * 64 = 402
                initial={{ strokeDashoffset: 402 }}
                animate={{ strokeDashoffset: 402 - (402 * parseFloat(cgpa)) / 10 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-foreground tracking-tight">{cgpa}</span>
              <span className="text-[9px] text-muted-text uppercase font-bold">out of 10.0</span>
            </div>
          </div>

          <div className="mt-4 space-y-1">
            <span className={`text-xs font-bold ${rating.color}`}>{rating.label}</span>
            <p className="text-[10px] text-muted-text">Weighted across {totalCredits} credits</p>
          </div>
        </div>

        {/* Course Statistics summary */}
        <div className="md:col-span-2 p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-heading font-extrabold text-sm mb-4 flex items-center gap-1.5">
              <Sparkles className="text-yellow-500 w-4.5 h-4.5" />
              Academic Standing
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
              <div className="p-3 bg-muted-bg/30 border border-border/80 rounded-xl">
                <span className="text-[10px] text-muted-text uppercase block font-semibold">Total Credits</span>
                <span className="text-lg font-black text-foreground">{totalCredits}</span>
              </div>
              <div className="p-3 bg-muted-bg/30 border border-border/80 rounded-xl">
                <span className="text-[10px] text-muted-text uppercase block font-semibold">Total Courses</span>
                <span className="text-lg font-black text-foreground">{gpaCourses.length}</span>
              </div>
              <div className="p-3 bg-muted-bg/30 border border-border/80 rounded-xl col-span-2 sm:col-span-1">
                <span className="text-[10px] text-muted-text uppercase block font-semibold">Quality Points</span>
                <span className="text-lg font-black text-foreground">{totalGradePoints}</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-muted-bg/10 rounded-xl border border-dashed border-border/80 text-xs text-muted-text leading-relaxed">
            🎓 **GPA Computation Mandate**: Let's maintain a CGPA above 8.0 to satisfy placement eligibility requirements of leading tech firms. Update your mid-term grading inputs below.
          </div>
        </div>
      </div>

      {/* Course Listing Table */}
      <div className="p-5 rounded-2xl bg-card border border-border shadow-sm overflow-hidden select-none">
        <h3 className="font-heading font-extrabold text-sm mb-4">Graded Course Ledger</h3>
        
        {gpaCourses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-text font-bold uppercase tracking-wider">
                  <th className="pb-3">Course / Subject</th>
                  <th className="pb-3 text-center">Semester</th>
                  <th className="pb-3 text-center">Credits</th>
                  <th className="pb-3 text-center">Grade Point</th>
                  <th className="pb-3 text-center">Letter Grade</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {gpaCourses.map((c) => {
                  const points = gradePointsMap[c.grade] ?? 0;
                  return (
                    <tr key={c.id} className="hover:bg-muted-bg/10 transition-colors">
                      <td className="py-3 font-semibold text-foreground">{c.name}</td>
                      <td className="py-3 text-center font-medium">Sem {c.semester}</td>
                      <td className="py-3 text-center font-semibold">{c.credits}</td>
                      <td className="py-3 text-center font-medium text-muted-text">{points}</td>
                      <td className="py-3 text-center">
                        <span className={`px-2 py-0.5 rounded font-bold ${
                          points >= 9 ? "bg-emerald-500/10 text-emerald-500" :
                          points >= 7 ? "bg-indigo-500/10 text-indigo-500" :
                          points >= 5 ? "bg-amber-500/10 text-amber-500" : "bg-red-500/10 text-red-500"
                        }`}>
                          {c.grade}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleDelete(c.id, c.name)}
                          className="p-1.5 rounded-lg text-muted-text hover:text-red-500 hover:bg-muted-bg/50 transition-colors cursor-pointer"
                          aria-label="Delete grade"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 bg-muted-bg/10 rounded-xl border border-dashed border-border/80">
            <GraduationCap className="mx-auto text-muted-text/50 mb-2" size={24} />
            <p className="text-xs text-muted-text font-medium">No graded courses recorded yet.</p>
          </div>
        )}
      </div>

      {/* Add Course Grade Modal */}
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
              className="fixed inset-x-4 top-[15%] max-w-md mx-auto bg-card border border-border rounded-3xl p-6 shadow-2xl z-50 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-6 pb-2 border-b border-border">
                <h3 className="font-heading font-extrabold text-lg">Record Course Grade</h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg bg-muted-bg text-muted-text hover:text-foreground cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle size={14} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleAdd} className="space-y-4">
                {/* Course name */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Course Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Design & Analysis of Algorithms"
                    className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {/* Semester */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Semester</label>
                    <select
                      value={semester}
                      onChange={(e) => setSemester(parseInt(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>
                          Sem {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  {/* Credits */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Credits</label>
                    <select
                      value={credits}
                      onChange={(e) => setCredits(parseInt(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                    >
                      {[1, 2, 3, 4, 5].map((c) => (
                        <option key={c} value={c}>
                          {c} Credits
                        </option>
                      ))}
                    </select>
                  </div>
                  {/* Grade */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Letter Grade</label>
                    <select
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm font-semibold text-foreground"
                    >
                      {GRADES.map((g) => (
                        <option key={g.grade} value={g.grade}>
                          {g.grade} ({g.desc})
                        </option>
                      ))}
                    </select>
                  </div>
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
                    Record Course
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
