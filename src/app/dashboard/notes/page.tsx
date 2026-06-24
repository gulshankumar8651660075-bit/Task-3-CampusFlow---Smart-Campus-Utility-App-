"use client";

import React, { useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { Plus, Trash2, Search, FileText, Download, Edit3, X, HelpCircle, FileDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { NoteItem } from "@/utils/mockData";

export default function NotesPage() {
  const { notes, addNote, updateNote, deleteNote } = useAppData();
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(notes[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState("");

  const selectedNote = notes.find((n) => n.id === selectedNoteId);

  const handleCreateNote = () => {
    const newNote = {
      title: "Untitled Note",
      content: "",
      subject: "General",
    };
    // Add note returns void in Context, but adds to the list with ID = no_ + Date.now()
    // To select the new note, we inspect the timestamp which will be the newest
    const mockId = "no_" + Date.now();
    
    // We override Context call to return ID or we search the list afterwards.
    // In our context: addNote uses date: "no_" + Date.now()
    // Let's call addNote and select it. Since we know its timestamp, let's select it:
    addNote(newNote);
    
    // Find the newly added note by checking what note isn't in our previous list
    // Or just select it after updating
    setTimeout(() => {
      // Find the note with the most recent updatedAt timestamp
      const sorted = [...notes].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      if (sorted.length > 0) {
        setSelectedNoteId(sorted[0].id);
      }
    }, 50);
  };

  const handleDelete = (id: string, noteTitle: string) => {
    if (confirm(`Remove note: "${noteTitle}"?`)) {
      deleteNote(id);
      if (selectedNoteId === id) {
        setSelectedNoteId(notes.find((n) => n.id !== id)?.id || null);
      }
    }
  };

  const handleDownload = (note: NoteItem) => {
    const element = document.createElement("a");
    const file = new Blob([note.content], { type: "text/markdown;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `${note.title.toLowerCase().replace(/\s+/g, "_")}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const filteredNotes = notes.filter((n) => {
    return (
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.subject.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="h-[calc(100vh-12rem)] md:h-[calc(100vh-8rem)] flex flex-col md:flex-row -m-4 md:-m-8 select-none">
      {/* Sidebar - Directory List */}
      <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-border flex flex-col bg-card flex-shrink-0">
        
        {/* Search & Actions */}
        <div className="p-4 border-b border-border space-y-3">
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-3 text-muted-text" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-xs font-semibold"
            />
          </div>

          <button
            onClick={handleCreateNote}
            className="flex items-center justify-center gap-2 py-2 px-4 w-full bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold rounded-xl transition-all shadow-md shadow-primary/10 cursor-pointer active:scale-[0.98]"
          >
            <Plus size={14} />
            <span>Create Note</span>
          </button>
        </div>

        {/* Directory feed */}
        <div className="flex-1 overflow-y-auto divide-y divide-border/60">
          {filteredNotes.length > 0 ? (
            filteredNotes.map((note) => {
              const isSelected = note.id === selectedNoteId;
              
              return (
                <div
                  key={note.id}
                  onClick={() => setSelectedNoteId(note.id)}
                  className={`p-4 flex gap-3 transition-colors cursor-pointer relative group ${
                    isSelected ? "bg-primary/5 dark:bg-primary/10" : "hover:bg-muted-bg/30"
                  }`}
                >
                  {isSelected && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                  )}

                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <FileText size={14} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-bold text-primary uppercase bg-primary/10 px-1.5 py-0.5 rounded-full">
                        {note.subject}
                      </span>
                      <span className="text-[8px] text-muted-text">
                        {new Date(note.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold truncate mt-1 text-foreground">{note.title || "Untitled Note"}</h4>
                    <p className="text-[10px] text-muted-text truncate mt-0.5">
                      {note.content ? note.content.replace(/[#*`]/g, "").slice(0, 45) : "Empty note content."}
                    </p>
                  </div>

                  {/* Delete button on hover */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(note.id, note.title);
                    }}
                    className="p-1 rounded bg-muted-bg/80 text-muted-text hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity self-center cursor-pointer absolute right-4"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-xs text-muted-text">
              No notes found. Create one to begin!
            </div>
          )}
        </div>
      </div>

      {/* Main Editing Area */}
      <div className="flex-1 flex flex-col bg-background relative overflow-hidden">
        {selectedNote ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Action Bar */}
            <div className="h-14 border-b border-border flex items-center justify-between px-6 bg-card flex-shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Notes Workspace</span>
              </div>
              
              <button
                onClick={() => handleDownload(selectedNote)}
                className="flex items-center gap-1.5 py-1.5 px-3 rounded-lg border border-border bg-card hover:bg-muted-bg text-[10px] font-bold cursor-pointer text-primary transition-all active:scale-[0.98]"
                title="Download Markdown note"
              >
                <FileDown size={14} />
                <span>Export .md</span>
              </button>
            </div>

            {/* Note fields */}
            <div className="flex-1 p-6 flex flex-col gap-4 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Title */}
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-muted-text">Note Title</label>
                  <input
                    type="text"
                    value={selectedNote.title}
                    onChange={(e) => updateNote(selectedNote.id, { title: e.target.value })}
                    placeholder="Note Title"
                    className="w-full px-4 py-2 rounded-xl bg-card border border-border focus:border-primary focus:outline-none text-sm font-bold text-foreground"
                  />
                </div>
                {/* Subject */}
                <div className="space-y-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-muted-text">Subject / Tag</label>
                  <input
                    type="text"
                    value={selectedNote.subject}
                    onChange={(e) => updateNote(selectedNote.id, { subject: e.target.value })}
                    placeholder="e.g. Web Development"
                    className="w-full px-4 py-2 rounded-xl bg-card border border-border focus:border-primary focus:outline-none text-sm font-semibold text-foreground"
                  />
                </div>
              </div>

              {/* Textarea editor */}
              <div className="flex-1 flex flex-col space-y-1 min-h-[200px]">
                <label className="text-[9px] font-bold uppercase tracking-wider text-muted-text">Markdown Editor</label>
                <textarea
                  value={selectedNote.content}
                  onChange={(e) => updateNote(selectedNote.id, { content: e.target.value })}
                  placeholder="# Study Notes&#10;&#10;Write markdown content here..."
                  className="flex-1 w-full p-4 rounded-2xl bg-card border border-border focus:border-primary focus:outline-none text-xs leading-relaxed font-mono resize-none text-foreground"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <FileText className="text-muted-text/30 mb-3" size={48} />
            <h3 className="font-heading font-extrabold text-base mb-1">Canvas is empty</h3>
            <p className="text-xs text-muted-text max-w-xs">
              Select an existing notes ledger from the left panel or create a new file to start writing.
            </p>
            <button
              onClick={handleCreateNote}
              className="mt-4 py-2.5 px-4 bg-primary text-primary-foreground text-xs font-bold rounded-xl hover:bg-primary/95 transition-all shadow-md shadow-primary/10 cursor-pointer"
            >
              Initialize Note
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
