"use client";

import { useState } from "react";

interface TodoFormProps {
  onSubmit: (title: string) => void;
  initialTitle?: string;
  buttonLabel?: string;
}

export default function TodoForm({
  onSubmit,
  initialTitle = "",
  buttonLabel = "Agregar",
}: TodoFormProps) {
  const [title, setTitle] = useState(initialTitle);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit(title.trim());
    setTitle("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full gap-3">
      <input
        type="text"
        placeholder="Nueva tarea..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="flex-1 rounded-xl border-2 border-pink-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 placeholder-gray-400 outline-none transition-all focus:border-pink-400 focus:ring-2 focus:ring-pink-200 dark:border-indigo-400/40 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/30"
      />
      <button
        type="submit"
        className="rounded-xl bg-gradient-to-r from-pink-400 to-rose-400 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:from-pink-500 hover:to-rose-500 hover:shadow-lg active:scale-95 dark:from-indigo-500 dark:to-purple-500 dark:hover:from-indigo-600 dark:hover:to-purple-600"
      >
        {buttonLabel}
      </button>
    </form>
  );
}
