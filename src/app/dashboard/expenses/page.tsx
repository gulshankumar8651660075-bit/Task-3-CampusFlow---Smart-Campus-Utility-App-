"use client";

import React, { useState, useEffect } from "react";
import { useAppData } from "@/context/AppDataContext";
import { Plus, Trash2, Wallet, PlusCircle, AlertCircle, X, TrendingDown, PieChart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, Tooltip, Legend } from "recharts";

const CATEGORIES = ["food", "books", "travel", "leisure", "other"] as const;
const COLORS = {
  food: "#f59e0b",   // amber
  books: "#10b981",  // emerald
  travel: "#3b82f6", // blue
  leisure: "#ec4899",// pink
  other: "#64748b"   // slate
};

export default function ExpensesPage() {
  const { expenses, addExpense, deleteExpense } = useAppData();
  const [allowance, setAllowance] = useState<number>(3000); // default monthly budget limit
  const [isAllowanceEditing, setIsAllowanceEditing] = useState(false);
  const [tempAllowance, setTempAllowance] = useState(allowance.toString());

  const [isMounted, setIsMounted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<typeof CATEGORIES[number]>("food");
  
  const [error, setError] = useState("");

  useEffect(() => {
    setIsMounted(true);
    // Load custom budget limit if set in localStorage
    const savedBudget = localStorage.getItem("student_allowance_limit");
    if (savedBudget) {
      setAllowance(parseInt(savedBudget));
      setTempAllowance(savedBudget);
    }
  }, []);

  const handleSaveBudgetLimit = () => {
    const val = parseInt(tempAllowance);
    if (!isNaN(val) && val > 0) {
      setAllowance(val);
      localStorage.setItem("student_allowance_limit", val.toString());
      setIsAllowanceEditing(false);
    }
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const val = parseFloat(amount);
    if (!title.trim() || isNaN(val) || val <= 0) {
      setError("Please fill in a valid title and positive amount.");
      return;
    }

    addExpense({
      title: title.trim(),
      amount: val,
      category,
    });

    setTitle("");
    setAmount("");
    setCategory("food");
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, expTitle: string) => {
    if (confirm(`Remove expense record: "${expTitle}"?`)) {
      deleteExpense(id);
    }
  };

  // Math metrics
  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const balance = allowance - totalSpent;
  const spentPercent = allowance > 0 ? Math.round((totalSpent / allowance) * 100) : 0;

  // Pie chart aggregation
  const getChartData = () => {
    const dataMap = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {} as { [key: string]: number });

    return Object.keys(dataMap).map((cat) => ({
      name: cat.charAt(0).toUpperCase() + cat.slice(1),
      value: dataMap[cat],
      color: COLORS[cat as typeof CATEGORIES[number]]
    }));
  };

  const chartData = getChartData();

  return (
    <div className="space-y-6 pb-10 select-none">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-heading font-extrabold tracking-tight">Allowance Budget Planner</h2>
          <p className="text-xs text-muted-text">Track your campus expenses, cafeteria tabs, and monthly allowance balance</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 py-2.5 px-4 bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-semibold rounded-xl transition-all shadow-md shadow-primary/20 cursor-pointer active:scale-[0.98] self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Record Expense</span>
        </button>
      </div>

      {/* Budget Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Balance Card */}
        <div className="p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col justify-between h-44 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-text">Remaining Allowance</span>
            <div className="p-2 bg-primary/10 text-primary rounded-xl">
              <Wallet size={16} />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-foreground tracking-tight">₹{balance}</span>
            
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[10px] text-muted-text">Budget Cap:</span>
              {isAllowanceEditing ? (
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    value={tempAllowance}
                    onChange={(e) => setTempAllowance(e.target.value)}
                    className="w-16 px-1.5 py-0.5 rounded bg-muted-bg border border-border text-xs text-foreground font-bold"
                  />
                  <button
                    onClick={handleSaveBudgetLimit}
                    className="text-[10px] text-emerald-500 font-bold hover:underline cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsAllowanceEditing(true)}
                  className="text-xs text-primary font-bold hover:underline cursor-pointer flex items-center gap-1"
                >
                  ₹{allowance} (Edit)
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Spent Metrics */}
        <div className="p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col justify-between h-44">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-text">Total Outgoings</span>
            <div className="p-2 bg-red-500/10 text-red-500 rounded-xl">
              <TrendingDown size={16} />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-foreground tracking-tight">₹{totalSpent}</span>
            <div className="w-full bg-muted-bg rounded-full h-1.5 mt-3 mb-1">
              <div
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  spentPercent >= 90 ? "bg-red-500" : spentPercent >= 75 ? "bg-amber-500" : "bg-primary"
                }`}
                style={{ width: `${Math.min(100, spentPercent)}%` }}
              />
            </div>
            <span className="text-[10px] text-muted-text block">Spent {spentPercent}% of total allowance</span>
          </div>
        </div>

        {/* Recharts Pie Chart visualizer */}
        <div className="p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col justify-between h-44">
          <span className="text-xs font-semibold text-muted-text mb-2">Category distribution</span>
          
          {isMounted && chartData.length > 0 ? (
            <div className="h-28 w-full select-none">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={25}
                    outerRadius={45}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "10px",
                      fontSize: "10px",
                      color: "var(--foreground)"
                    }}
                  />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="text-center py-4 text-xs text-muted-text font-medium">
              No categories populated yet.
            </div>
          )}
        </div>
      </div>

      {/* Expense ledger listings */}
      <div className="p-6 rounded-2xl bg-card border border-border shadow-sm overflow-hidden select-none">
        <h3 className="font-heading font-extrabold text-sm mb-4">Outgoings ledger</h3>

        {expenses.length > 0 ? (
          <div className="space-y-3">
            {expenses.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-border/80 hover:border-indigo-500/20 bg-muted-bg/10 hover:bg-muted-bg/30 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  {/* Category color dot */}
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: COLORS[item.category] }}
                  />
                  <div>
                    <h4 className="text-xs font-bold text-foreground">{item.title}</h4>
                    <span className="text-[9px] text-muted-text font-semibold uppercase">{item.category} • {item.date}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-xs font-black text-foreground">- ₹{item.amount}</span>
                  <button
                    onClick={() => handleDelete(item.id, item.title)}
                    className="p-1 rounded-lg text-muted-text hover:text-red-500 hover:bg-muted-bg/50 transition-colors cursor-pointer"
                    aria-label="Delete expense"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-muted-bg/10 rounded-xl border border-dashed border-border/80">
            <PieChart className="mx-auto text-muted-text/50 mb-2" size={24} />
            <p className="text-xs text-muted-text font-medium">All clear! No expenses logged this month.</p>
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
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
                <h3 className="font-heading font-extrabold text-lg">Log New Expense</h3>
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

              <form onSubmit={handleAddExpense} className="space-y-4">
                {/* Title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Expense description</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Reference Textbook photocopies"
                    className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Amount */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Amount Spent (₹)</label>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="e.g. 250"
                      className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                      required
                    />
                  </div>

                  {/* Category Selection */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm capitalize"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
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
                    Log Outgoing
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
