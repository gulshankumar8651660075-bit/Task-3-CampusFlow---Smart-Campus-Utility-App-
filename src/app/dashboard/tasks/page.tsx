"use client";

import React, { useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { Plus, Trash2, Edit2, Calendar, CheckCircle2, Circle, AlertCircle, X, CheckSquare, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TaskItem } from "@/utils/mockData";

export default function TasksPage() {
  const { tasks, addTask, updateTask, deleteTask, toggleTaskStatus } = useAppData();
  
  // Filtering states
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "completed">("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | "high" | "medium" | "low">("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>("medium");
  const [category, setCategory] = useState("");
  
  const [error, setError] = useState("");

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setDueDate("");
    setPriority("medium");
    setCategory("");
    setEditingTask(null);
    setError("");
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: TaskItem) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setDueDate(task.dueDate);
    setPriority(task.priority);
    setCategory(task.category);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title || !dueDate || !category) {
      setError("Please fill in all required task fields.");
      return;
    }

    const payload = { title, description, dueDate, priority, category };

    if (editingTask) {
      updateTask(editingTask.id, payload);
    } else {
      addTask(payload);
    }

    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (confirm("Delete this assignment?")) {
      deleteTask(id);
    }
  };

  // Filter Tasks
  const filteredTasks = tasks.filter((t) => {
    const statusMatch = statusFilter === "all" || t.status === statusFilter;
    const priorityMatch = priorityFilter === "all" || t.priority === priorityFilter;
    return statusMatch && priorityMatch;
  });

  // Calculate Progress
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter((t) => t.status === "completed").length;
  const progressPercent = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  return (
    <div className="space-y-6 pb-10">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-heading font-extrabold tracking-tight">Assignment Tracker</h2>
          <p className="text-xs text-muted-text">Manage your assignments, deadlines, and project submissions</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center justify-center gap-2 py-2.5 px-4 bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-semibold rounded-xl transition-all shadow-md shadow-primary/20 cursor-pointer active:scale-[0.98] self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>New Task</span>
        </button>
      </div>

      {/* Progress Card */}
      <div className="p-5 rounded-2xl bg-card border border-border flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="space-y-1 w-full md:w-auto">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <Sparkles className="text-yellow-500 w-4 h-4" />
            Semester Milestones
          </h3>
          <p className="text-xs text-muted-text">
            You have cleared {completedTasksCount} of {totalTasksCount} tasks ({progressPercent}% finished)
          </p>
        </div>

        <div className="flex items-center gap-4 w-full md:w-80 flex-shrink-0">
          <span className="text-xs font-semibold text-muted-text">{progressPercent}%</span>
          <div className="w-full bg-muted-bg rounded-full h-2.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="h-2.5 rounded-full bg-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Filter Options */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between border-b border-border pb-4 select-none">
        {/* Status Filters */}
        <div className="flex gap-1 bg-muted-bg p-1 rounded-xl self-start">
          {(["all", "pending", "completed"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                statusFilter === status
                  ? "bg-card text-foreground shadow"
                  : "text-muted-text hover:text-foreground"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Priority Filters */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-text font-medium">Priority:</span>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as any)}
            className="px-3 py-1.5 rounded-xl bg-card border border-border focus:outline-none focus:border-primary text-xs font-bold cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => {
              const isCompleted = task.status === "completed";
              
              return (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  className={`p-4 rounded-2xl border transition-all flex items-start gap-4 ${
                    isCompleted 
                      ? "bg-muted-bg/25 border-border/40 text-muted-text" 
                      : "bg-card border-border hover:border-indigo-500/20 shadow-sm"
                  }`}
                >
                  {/* Status checkbox */}
                  <button
                    onClick={() => toggleTaskStatus(task.id)}
                    className="mt-1 cursor-pointer flex-shrink-0"
                    aria-label="Toggle Complete"
                  >
                    {isCompleted ? (
                      <CheckCircle2 size={18} className="text-emerald-500" />
                    ) : (
                      <Circle size={18} className="text-muted-text hover:text-primary transition-colors" />
                    )}
                  </button>

                  {/* Task details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className={`text-sm font-bold truncate leading-snug ${isCompleted ? "line-through" : "text-foreground"}`}>
                          {task.title}
                        </h4>
                        <p className="text-xs text-muted-text mt-1 leading-relaxed line-clamp-2">{task.description}</p>
                      </div>
                      
                      <div className="flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity flex-shrink-0">
                        <button
                          onClick={() => handleOpenEditModal(task)}
                          className="p-1.5 hover:bg-muted-bg rounded-lg cursor-pointer text-foreground"
                          aria-label="Edit"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => handleDelete(task.id)}
                          className="p-1.5 hover:bg-muted-bg rounded-lg cursor-pointer text-red-500"
                          aria-label="Delete"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mt-3">
                      <span className="text-[10px] font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                        {task.category}
                      </span>
                      <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        task.priority === "high" 
                          ? "bg-red-500/10 text-red-500" 
                          : task.priority === "medium" 
                            ? "bg-amber-500/10 text-amber-500" 
                            : "bg-blue-500/10 text-blue-500"
                      }`}>
                        {task.priority}
                      </span>
                      <span className="text-[10px] text-muted-text flex items-center gap-1 ml-auto">
                        <Calendar size={11} />
                        Due: {task.dueDate}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <motion.div
              layout
              className="text-center py-16 bg-card border border-border border-dashed rounded-3xl"
            >
              <CheckSquare className="mx-auto text-muted-text/50 mb-3" size={32} />
              <p className="text-sm font-semibold text-muted-text">No assignments match your criteria</p>
              <button
                onClick={handleOpenAddModal}
                className="mt-3 text-xs text-primary font-bold hover:underline cursor-pointer"
              >
                Create a new task
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Add / Edit Task Modal Drawer */}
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
                  {editingTask ? "Modify Assignment" : "Record New Assignment"}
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
                {/* Title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Task / Assignment Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. DBMS Normalization assignment"
                    className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                    required
                  />
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Task Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide details about expectations, files to upload, links, etc."
                    className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm h-24 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Category */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Category / Course</label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="e.g. DBMS, Web Dev"
                      className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                      required
                    />
                  </div>

                  {/* Due Date */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Deadline Date</label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                      required
                    />
                  </div>
                </div>

                {/* Priority Selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Priority Level</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["low", "medium", "high"] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setPriority(lvl)}
                        className={`py-2 border rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                          priority === lvl
                            ? lvl === "high"
                              ? "bg-red-500/10 border-red-500 text-red-500"
                              : lvl === "medium"
                                ? "bg-amber-500/10 border-amber-500 text-amber-500"
                                : "bg-blue-500/10 border-blue-500 text-blue-500"
                            : "border-border bg-card text-muted-text hover:text-foreground hover:bg-muted-bg/50"
                        }`}
                      >
                        {lvl}
                      </button>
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
