"use client";

import { useState } from "react";
import { Todo } from "@/services/api";
import { useTodos } from "@/context/TodoContext";

interface TodoItemProps {
  todo: Todo;
}

export default function TodoItem({ todo }: TodoItemProps) {
  const { deleteTodo, editTodo, toggleDone } = useTodos();
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);

  const handleSave = () => {
    if (!editTitle.trim()) return;
    editTodo(todo.id, editTitle.trim());
    setEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(todo.title);
    setEditing(false);
  };

  return (
    <div
      className={`group relative rounded-2xl border-2 p-5 shadow-sm transition-all duration-200 hover:shadow-md ${
        todo.done
          ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-700/50 dark:bg-emerald-900/20"
          : "border-white/80 bg-white/70 dark:border-gray-700/50 dark:bg-gray-800/50"
      }`}
    >
      {editing ? (
        /* ---- MODO EDICIÓN ---- */
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full rounded-xl border-2 border-sky-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 outline-none transition-all focus:border-sky-400 focus:ring-2 focus:ring-sky-200 dark:border-sky-400/40 dark:bg-gray-800 dark:text-gray-100 dark:focus:border-sky-400 dark:focus:ring-sky-400/30"
          />
          <div className="flex gap-2 self-end">
            <button
              onClick={handleCancel}
              className="rounded-lg bg-gray-200 px-4 py-1.5 text-xs font-semibold text-gray-600 transition-all hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="rounded-lg bg-gradient-to-r from-sky-400 to-cyan-400 px-4 py-1.5 text-xs font-semibold text-white shadow transition-all hover:from-sky-500 hover:to-cyan-500 active:scale-95"
            >
              Guardar
            </button>
          </div>
        </div>
      ) : (
        /* ---- MODO VISUALIZACIÓN ---- */
        <>
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`text-base font-bold tracking-tight ${
                todo.done
                  ? "line-through text-emerald-500 dark:text-emerald-400"
                  : "text-gray-800 dark:text-gray-100"
              }`}
            >
              {todo.title}
            </h3>
            <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                onClick={() => setEditing(true)}
                className="rounded-lg p-1.5 text-gray-400 transition-all hover:bg-sky-100 hover:text-sky-600 dark:hover:bg-sky-900/50 dark:hover:text-sky-400"
                aria-label="Editar"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                </svg>
              </button>
              <button
                onClick={() => deleteTodo(todo.id)}
                className="rounded-lg p-1.5 text-gray-400 transition-all hover:bg-red-100 hover:text-red-500 dark:hover:bg-red-900/50 dark:hover:text-red-400"
                aria-label="Eliminar"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              </button>
            </div>
          </div>

          {/* Checkbox */}
          <button
            onClick={() => toggleDone(todo.id)}
            className={`mt-3 flex items-center gap-2 text-xs font-semibold transition-all ${
              todo.done
                ? "text-emerald-500 dark:text-emerald-400"
                : "text-gray-400 hover:text-emerald-500 dark:hover:text-emerald-400"
            }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-md border-2 transition-all ${
                todo.done
                  ? "border-emerald-400 bg-emerald-400 text-white dark:border-emerald-500 dark:bg-emerald-500"
                  : "border-gray-300 dark:border-gray-500"
              }`}
            >
              {todo.done && (
                <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              )}
            </span>
            {todo.done ? "Completada" : "Marcar como completada"}
          </button>
        </>
      )}
    </div>
  );
}
