"use client";

import React, { useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { Plus, Trash2, Edit2, Clock, MapPin, User, X, Calendar, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ClassItem } from "@/utils/mockData";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
const COLOR_OPTIONS = ["blue", "emerald", "purple", "amber", "rose", "pink", "violet"] as const;

export default function TimetablePage() {
  const { classes, addClass, updateClass, deleteClass } = useAppData();
  const [selectedDay, setSelectedDay] = useState<typeof DAYS[number]>("Monday");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");

  // Form States
  const [subject, setSubject] = useState("");
  const [room, setRoom] = useState("");
  const [teacher, setTeacher] = useState("");
  const [day, setDay] = useState<typeof DAYS[number]>("Monday");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [color, setColor] = useState<string>("blue");
  
  const [error, setError] = useState("");

  const resetForm = () => {
    setSubject("");
    setRoom("");
    setTeacher("");
    setDay("Monday");
    setStartTime("");
    setEndTime("");
    setColor("blue");
    setEditingClass(null);
    setError("");
  };

  const handleOpenAddModal = () => {
    resetForm();
    setDay(selectedDay);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cls: ClassItem) => {
    setEditingClass(cls);
    setSubject(cls.subject);
    setRoom(cls.room);
    setTeacher(cls.teacher);
    setDay(cls.day);
    setStartTime(cls.startTime);
    setEndTime(cls.endTime);
    setColor(cls.color);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!subject || !room || !teacher || !startTime || !endTime) {
      setError("Please fill in all class details.");
      return;
    }

    if (startTime >= endTime) {
      setError("Start time must be before end time.");
      return;
    }

    const payload = { subject, room, teacher, day, startTime, endTime, color };

    if (editingClass) {
      updateClass(editingClass.id, payload);
    } else {
      addClass(payload);
    }

    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to remove this class?")) {
      deleteClass(id);
    }
  };

  const filteredClasses = classes
    .filter((c) => c.day === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Color classes resolver
  const getColorClasses = (colorName: string) => {
    switch (colorName) {
      case "emerald":
        return "bg-emerald-500/10 border-emerald-500/30 text-emerald-500 dark:bg-emerald-950/20 dark:border-emerald-500/20";
      case "blue":
        return "bg-blue-500/10 border-blue-500/30 text-blue-500 dark:bg-blue-950/20 dark:border-blue-500/20";
      case "purple":
        return "bg-purple-500/10 border-purple-500/30 text-purple-500 dark:bg-purple-950/20 dark:border-purple-500/20";
      case "amber":
        return "bg-amber-500/10 border-amber-500/30 text-amber-500 dark:bg-amber-950/20 dark:border-amber-500/20";
      case "rose":
        return "bg-rose-500/10 border-rose-500/30 text-rose-500 dark:bg-rose-950/20 dark:border-rose-500/20";
      case "pink":
        return "bg-pink-500/10 border-pink-500/30 text-pink-500 dark:bg-pink-950/20 dark:border-pink-500/20";
      case "violet":
        return "bg-violet-500/10 border-violet-500/30 text-violet-500 dark:bg-violet-950/20 dark:border-violet-500/20";
      default:
        return "bg-slate-500/10 border-slate-500/30 text-slate-500 dark:bg-slate-950/20 dark:border-slate-500/20";
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-heading font-extrabold tracking-tight">Class Timetable</h2>
          <p className="text-xs text-muted-text">Plan your weekly lectures, class venues, and professors</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center justify-center gap-2 py-2.5 px-4 bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-semibold rounded-xl transition-all shadow-md shadow-primary/20 cursor-pointer active:scale-[0.98] self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Add Lecture</span>
        </button>
      </div>

      {/* View Switcher Toggle */}
      <div className="flex justify-end gap-2 mb-2 select-none">
        <button
          onClick={() => setViewMode("list")}
          type="button"
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            viewMode === "list" ? "bg-primary text-primary-foreground shadow" : "bg-muted-bg text-muted-text hover:text-foreground"
          }`}
        >
          Daily List
        </button>
        <button
          onClick={() => setViewMode("calendar")}
          type="button"
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            viewMode === "calendar" ? "bg-primary text-primary-foreground shadow" : "bg-muted-bg text-muted-text hover:text-foreground"
          }`}
        >
          Weekly Calendar
        </button>
      </div>

      {viewMode === "list" ? (
        <>
          {/* Day Tabs */}
          <div className="flex overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 gap-2 border-b border-border select-none">
            {DAYS.map((dayName) => {
              const count = classes.filter((c) => c.day === dayName).length;
              const isSelected = selectedDay === dayName;

              return (
                <button
                  key={dayName}
                  onClick={() => setSelectedDay(dayName)}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-all whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-text hover:text-foreground"
                  }`}
                >
                  <span>{dayName}</span>
                  {count > 0 && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      isSelected ? "bg-primary/10 text-primary" : "bg-muted-bg text-muted-text"
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Timetable Items Timeline */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedDay}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {filteredClasses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredClasses.map((cls) => {
                    const colorTheme = getColorClasses(cls.color);
                    
                    return (
                      <div
                        key={cls.id}
                        className={`p-5 rounded-2xl border transition-all flex flex-col justify-between h-44 ${colorTheme}`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                              <Clock size={11} />
                              {cls.startTime} - {cls.endTime}
                            </span>
                            
                            <div className="flex items-center gap-1.5 opacity-60 hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => handleOpenEditModal(cls)}
                                className="p-1.5 hover:bg-card rounded-lg cursor-pointer text-foreground"
                                aria-label="Edit"
                              >
                                <Edit2 size={13} />
                              </button>
                              <button
                                onClick={() => handleDelete(cls.id)}
                                className="p-1.5 hover:bg-card rounded-lg text-red-500 cursor-pointer"
                                aria-label="Delete"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                          
                          <h3 className="font-heading font-extrabold text-lg mt-2 text-foreground">{cls.subject}</h3>
                        </div>

                        <div className="flex items-center justify-between border-t border-current/10 pt-3 mt-4 text-xs font-semibold">
                          <span className="flex items-center gap-1">
                            <User size={12} className="opacity-70" />
                            {cls.teacher}
                          </span>
                          <span className="flex items-center gap-1 px-2.5 py-1 bg-card/65 rounded-lg border border-border/10">
                            <MapPin size={11} className="opacity-70" />
                            {cls.room}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-16 bg-card border border-border border-dashed rounded-3xl">
                  <Calendar className="mx-auto text-muted-text/50 mb-3" size={32} />
                  <p className="text-sm font-semibold text-muted-text">No lectures scheduled for {selectedDay}</p>
                  <button
                    onClick={handleOpenAddModal}
                    className="mt-3 text-xs text-primary font-bold hover:underline cursor-pointer"
                  >
                    Schedule your first lecture
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-4 select-none overflow-x-auto pb-6">
          {DAYS.map((dayName) => {
            const dayClasses = classes
              .filter((c) => c.day === dayName)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            
            return (
              <div key={dayName} className="min-w-[140px] bg-card border border-border rounded-2xl p-3.5 flex flex-col space-y-3.5 shadow-sm">
                <div className="text-center pb-2 border-b border-border">
                  <h4 className="text-xs font-bold text-foreground">{dayName}</h4>
                  <span className="text-[9px] text-muted-text block mt-0.5">{dayClasses.length} Lectures</span>
                </div>
                
                <div className="flex-1 space-y-2.5 max-h-[420px] overflow-y-auto pr-0.5 scrollbar-thin">
                  {dayClasses.length > 0 ? (
                    dayClasses.map((cls) => {
                      const colorTheme = getColorClasses(cls.color);
                      return (
                        <div key={cls.id} className={`p-3 rounded-xl border text-[10px] space-y-1 relative group hover:shadow-sm transition-all ${colorTheme}`}>
                          <div className="flex justify-between items-center gap-1">
                            <span className="font-extrabold tracking-tight block truncate pr-2 max-w-[85px]">{cls.subject}</span>
                            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => handleOpenEditModal(cls)} className="p-0.5 hover:bg-card rounded cursor-pointer text-foreground"><Edit2 size={9} /></button>
                              <button onClick={() => handleDelete(cls.id)} className="p-0.5 hover:bg-card rounded cursor-pointer text-red-500"><Trash2 size={9} /></button>
                            </div>
                          </div>
                          <span className="text-[8px] opacity-70 block">{cls.startTime} - {cls.endTime}</span>
                          <span className="text-[8px] opacity-70 block font-medium">Room: {cls.room}</span>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-8 text-center text-[9px] text-muted-text italic">
                      No classes
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal Drawer */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black z-50"
            />
            {/* Dialog Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-[10%] max-w-lg mx-auto bg-card border border-border rounded-3xl p-6 shadow-2xl z-50 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-6 pb-2 border-b border-border">
                <h3 className="font-heading font-extrabold text-lg">
                  {editingClass ? "Modify Lecture" : "Schedule New Lecture"}
                </h3>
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

              <form onSubmit={handleSave} className="space-y-4">
                {/* Subject */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Subject Name</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Data Structures"
                    className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Instructor */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Teacher / Instructor</label>
                    <input
                      type="text"
                      value={teacher}
                      onChange={(e) => setTeacher(e.target.value)}
                      placeholder="e.g. Dr. A. Sharma"
                      className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                      required
                    />
                  </div>
                  {/* Classroom */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Room / Lab</label>
                    <input
                      type="text"
                      value={room}
                      onChange={(e) => setRoom(e.target.value)}
                      placeholder="e.g. Room 201"
                      className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {/* Day */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Weekday</label>
                    <select
                      value={day}
                      onChange={(e) => setDay(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                    >
                      {DAYS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  {/* Start time */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Start Time</label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                      required
                    />
                  </div>
                  {/* End time */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">End Time</label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                      required
                    />
                  </div>
                </div>

                {/* Color Tag chooser */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text block">Visual Card Theme</label>
                  <div className="flex gap-2 flex-wrap">
                    {COLOR_OPTIONS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-all flex items-center justify-center ${
                          color === c ? "border-foreground scale-110 shadow" : "border-transparent"
                        }`}
                        style={{
                          backgroundColor:
                            c === "blue" ? "#3b82f6" :
                            c === "emerald" ? "#10b981" :
                            c === "purple" ? "#a855f7" :
                            c === "amber" ? "#f59e0b" :
                            c === "rose" ? "#f43f5e" :
                            c === "pink" ? "#ec4899" : "#8b5cf6"
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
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
                    Save Changes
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
