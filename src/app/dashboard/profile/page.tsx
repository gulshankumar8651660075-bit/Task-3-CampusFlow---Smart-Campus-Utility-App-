"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { User, Key, Calendar, Clock, MapPin, Plus, Trash2, X, AlertCircle, CheckCircle2, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const AVATAR_PRESETS = [
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=256", // Rohan
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=256", // Female preset
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256", // Male preset
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=256", // Alternate
  "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&q=80&w=256", // Avatar 3D
  "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=256"  // Avatar 3D alternate
];

export default function ProfilePage() {
  const { user, updateProfile, changePassword } = useAuth();
  const { exams, addExam, deleteExam } = useAppData();

  const [activeTab, setActiveTab] = useState<"account" | "exams">("account");
  
  // Account Form states
  const [name, setName] = useState(user?.profile.name || "");
  const [rollNo, setRollNo] = useState(user?.profile.rollNo || "");
  const [branch, setBranch] = useState(user?.profile.branch || "");
  const [semester, setSemester] = useState(user?.profile.semester || 4);
  const [avatar, setAvatar] = useState(user?.profile.avatar || "");
  
  // Password states
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [passMessage, setPassMessage] = useState("");
  const [passError, setPassError] = useState("");
  const [passLoading, setPassLoading] = useState(false);

  // Exam Form states
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [examSubject, setExamSubject] = useState("");
  const [examDate, setExamDate] = useState("");
  const [examTime, setExamTime] = useState("");
  const [examSyllabus, setExamSyllabus] = useState("");
  const [examRoom, setExamRoom] = useState("");
  const [examError, setExamError] = useState("");

  // Live countdown states tick
  const [nowTime, setNowTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setNowTime(new Date());
    }, 60000); // update every minute
    return () => clearInterval(interval);
  }, []);

  if (!user) return null;

  const handleUpdateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      rollNo,
      branch,
      semester,
      avatar,
    });
    alert("Profile configurations saved successfully!");
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError("");
    setPassMessage("");
    setPassLoading(true);

    if (!oldPass || !newPass) {
      setPassError("Please provide password values.");
      setPassLoading(false);
      return;
    }

    const res = await changePassword(oldPass, newPass);
    setPassLoading(false);
    
    if (res.success) {
      setPassMessage("Credentials updated successfully!");
      setOldPass("");
      setNewPass("");
    } else {
      setPassError(res.error || "Password change failed.");
    }
  };

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    setExamError("");

    if (!examSubject.trim() || !examDate || !examTime || !examSyllabus.trim() || !examRoom.trim()) {
      setExamError("Please fill in all exam schedule fields.");
      return;
    }

    addExam({
      subject: examSubject.trim(),
      date: examDate,
      time: examTime,
      syllabus: examSyllabus.trim(),
      room: examRoom.trim(),
    });

    setExamSubject("");
    setExamDate("");
    setExamTime("");
    setExamSyllabus("");
    setExamRoom("");
    setIsExamModalOpen(false);
  };

  const handleDeleteExam = (id: string, subject: string) => {
    if (confirm(`Remove exam schedule: "${subject}"?`)) {
      deleteExam(id);
    }
  };

  // Math Helper for countdown calculations
  const getCountdown = (targetDateStr: string, targetTimeStr: string) => {
    const target = new Date(`${targetDateStr}T${targetTimeStr}:00`);
    const diffMs = target.getTime() - nowTime.getTime();

    if (diffMs <= 0) {
      return { label: "Completed", isOver: true };
    }

    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    let label = "";
    if (days > 0) {
      label = `${days}d ${hours}h left`;
    } else if (hours > 0) {
      label = `${hours}h ${mins}m left`;
    } else {
      label = `${mins}m left`;
    }

    return { label, isOver: false };
  };

  return (
    <div className="space-y-6 pb-10 select-none">
      {/* Header Panel */}
      <div>
        <h2 className="text-2xl font-heading font-extrabold tracking-tight">Student Control Panel</h2>
        <p className="text-xs text-muted-text">Manage your profile metadata, account security settings, and exam countdowns</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border select-none">
        <button
          onClick={() => setActiveTab("account")}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-bold text-sm transition-all cursor-pointer ${
            activeTab === "account"
              ? "border-primary text-primary"
              : "border-transparent text-muted-text hover:text-foreground"
          }`}
        >
          <User size={16} />
          <span>Profile & Security</span>
        </button>
        
        {user.role === "student" && (
          <button
            onClick={() => setActiveTab("exams")}
            className={`flex items-center gap-2 px-6 py-3 border-b-2 font-bold text-sm transition-all cursor-pointer ${
              activeTab === "exams"
                ? "border-primary text-primary"
                : "border-transparent text-muted-text hover:text-foreground"
            }`}
          >
            <Calendar size={16} />
            <span>Exam Schedules ({exams.length})</span>
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {/* Account Details Tab */}
        {activeTab === "account" && (
          <motion.div
            key="account-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Profile fields Form */}
            <div className="lg:col-span-8 p-6 md:p-8 rounded-3xl bg-card border border-border shadow-sm space-y-6">
              <h3 className="font-heading font-extrabold text-sm border-b border-border pb-2">Profile Configurations</h3>
              
              <form onSubmit={handleUpdateAccount} className="space-y-4">
                
                {/* Avatar presets panel */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Select Avatar profile</label>
                  <div className="flex flex-wrap gap-3">
                    {AVATAR_PRESETS.map((preset, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setAvatar(preset)}
                        className={`w-12 h-12 rounded-full border-2 overflow-hidden transition-all cursor-pointer hover:scale-105 ${
                          avatar === preset ? "border-primary scale-110 shadow-md" : "border-transparent opacity-70"
                        }`}
                      >
                        <img src={preset} alt={`Avatar ${index}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm text-foreground font-semibold"
                      required
                    />
                  </div>
                  
                  {/* Email (Read only) */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Academic Email Address</label>
                    <input
                      type="text"
                      value={user.profile.email}
                      disabled
                      className="w-full px-4 py-2.5 rounded-xl bg-muted-bg/50 border border-border text-sm text-muted-text cursor-not-allowed font-semibold"
                    />
                  </div>
                </div>

                {user.role === "student" && (
                  <div className="grid grid-cols-3 gap-4">
                    {/* Roll No */}
                    <div className="space-y-1 col-span-2 sm:col-span-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Roll Number</label>
                      <input
                        type="text"
                        value={rollNo}
                        onChange={(e) => setRollNo(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm text-foreground font-semibold"
                        required
                      />
                    </div>
                    {/* Branch */}
                    <div className="space-y-1 col-span-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Branch / Dept</label>
                      <input
                        type="text"
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm text-foreground font-semibold"
                        required
                      />
                    </div>
                    {/* Semester */}
                    <div className="space-y-1 col-span-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Current Semester</label>
                      <select
                        value={semester}
                        onChange={(e) => setSemester(parseInt(e.target.value))}
                        className="w-full px-3 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm text-foreground font-semibold"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                          <option key={s} value={s}>
                            Semester {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold transition-all shadow-md shadow-primary/10 cursor-pointer active:scale-[0.98] mt-4"
                >
                  Save Configurations
                </button>
              </form>
            </div>

            {/* Change Password Panel */}
            <div className="lg:col-span-4 p-6 md:p-8 rounded-3xl bg-card border border-border shadow-sm space-y-6">
              <h3 className="font-heading font-extrabold text-sm border-b border-border pb-2">Change Password</h3>
              
              {passMessage && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs flex items-center gap-2">
                  <CheckCircle2 size={14} className="flex-shrink-0" />
                  <span>{passMessage}</span>
                </div>
              )}

              {passError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                  <ShieldAlert size={14} className="flex-shrink-0" />
                  <span>{passError}</span>
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Old Password</label>
                  <input
                    type="password"
                    value={oldPass}
                    onChange={(e) => setOldPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm font-mono"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">New Password</label>
                  <input
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm font-mono"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={passLoading}
                  className="w-full py-2.5 bg-primary hover:bg-primary/95 text-primary-foreground font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all active:scale-[0.98]"
                >
                  {passLoading ? "Processing..." : "Update Credentials"}
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {/* Exam Countdowns Tab */}
        {activeTab === "exams" && (
          <motion.div
            key="exams-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Actions header */}
            <div className="flex justify-between items-center pb-2 border-b border-border">
              <span className="text-xs text-muted-text font-semibold">Keep track of your mid-term and finals dates</span>
              <button
                onClick={() => setIsExamModalOpen(true)}
                className="flex items-center gap-1.5 py-2 px-3.5 bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold rounded-xl transition-all shadow-md shadow-primary/10 cursor-pointer active:scale-[0.98]"
              >
                <Plus size={14} />
                <span>Add Exam Schedule</span>
              </button>
            </div>

            {/* Exam cards grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {exams.length > 0 ? (
                exams.map((ex) => {
                  const countdown = getCountdown(ex.date, ex.time);
                  
                  return (
                    <div
                      key={ex.id}
                      className="p-5 rounded-2xl bg-card border border-border shadow-sm relative overflow-hidden group hover:border-indigo-500/20 transition-all flex flex-col justify-between h-48"
                    >
                      {/* Delete button */}
                      <button
                        onClick={() => handleDeleteExam(ex.id, ex.subject)}
                        className="absolute right-4 top-4 p-1.5 rounded-lg text-muted-text hover:text-red-500 hover:bg-muted-bg/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        aria-label="Delete Exam"
                      >
                        <Trash2 size={13} />
                      </button>

                      {/* Header details */}
                      <div>
                        <div className="flex items-center justify-between gap-4 mr-6">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                            countdown.isOver
                              ? "bg-muted-bg text-muted-text"
                              : "bg-red-500/10 text-red-500"
                          }`}>
                            {countdown.label}
                          </span>
                          
                          <span className="text-[10px] text-muted-text flex items-center gap-1">
                            <Clock size={11} />
                            {ex.date} @ {ex.time}
                          </span>
                        </div>

                        <h3 className="font-heading font-extrabold text-base text-foreground mt-3">{ex.subject}</h3>
                        <p className="text-[11px] text-muted-text mt-1 leading-relaxed line-clamp-2">
                          **Syllabus**: {ex.syllabus}
                        </p>
                      </div>

                      {/* Footer venue */}
                      <div className="border-t border-border/50 pt-3 mt-4 flex items-center justify-between text-[10px] text-muted-text font-semibold">
                        <span className="flex items-center gap-1">
                          <MapPin size={11} className="text-primary" />
                          Exam Room: {ex.room}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-full text-center py-16 bg-card border border-border border-dashed rounded-3xl">
                  <Calendar className="mx-auto text-muted-text/50 mb-3" size={32} />
                  <p className="text-sm font-semibold text-muted-text">No exams scheduled. All clear!</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Exam Modal */}
      <AnimatePresence>
        {isExamModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsExamModalOpen(false)}
              className="fixed inset-0 bg-black z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-[10%] max-w-lg mx-auto bg-card border border-border rounded-3xl p-6 shadow-2xl z-50 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-6 pb-2 border-b border-border">
                <h3 className="font-heading font-extrabold text-lg">Schedule Exam date</h3>
                <button
                  onClick={() => setIsExamModalOpen(false)}
                  className="p-1 rounded-lg bg-muted-bg text-muted-text hover:text-foreground cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {examError && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle size={14} />
                  <span>{examError}</span>
                </div>
              )}

              <form onSubmit={handleAddExam} className="space-y-4">
                {/* Subject */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Exam Subject</label>
                  <input
                    type="text"
                    value={examSubject}
                    onChange={(e) => setExamSubject(e.target.value)}
                    placeholder="e.g. Data Structures Mid-Term"
                    className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Date */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Exam Date</label>
                    <input
                      type="date"
                      value={examDate}
                      onChange={(e) => setExamDate(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                      required
                    />
                  </div>
                  {/* Time */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Exam Time</label>
                    <input
                      type="time"
                      value={examTime}
                      onChange={(e) => setExamTime(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                      required
                    />
                  </div>
                </div>

                {/* Syllabus */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Exam Syllabus / Chapters</label>
                  <input
                    type="text"
                    value={examSyllabus}
                    onChange={(e) => setExamSyllabus(e.target.value)}
                    placeholder="e.g. Trees, Graphs, Normalization, etc."
                    className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                    required
                  />
                </div>

                {/* Exam room */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Exam Venue Room</label>
                  <input
                    type="text"
                    value={examRoom}
                    onChange={(e) => setExamRoom(e.target.value)}
                    placeholder="e.g. LH-201, Lab-4"
                    className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                    required
                  />
                </div>

                {/* Action buttons */}
                <div className="flex gap-3 justify-end pt-4 border-t border-border mt-6">
                  <button
                    type="button"
                    onClick={() => setIsExamModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-border hover:bg-muted-bg text-sm font-semibold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-semibold transition-all cursor-pointer"
                  >
                    Schedule Exam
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
