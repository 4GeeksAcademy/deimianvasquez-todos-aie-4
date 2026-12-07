"use client";

import { useEffect, useState } from "react";
import { useTodos } from "@/context/TodoContext";
import TodoForm from "@/components/TodoForm";
import TodoItem from "@/components/TodoItem";

const ITEMS_PER_PAGE = 20;

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-3 flex items-center justify-center gap-2">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 0}
        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-gray-400 transition-all hover:bg-white/50 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed dark:text-gray-500 dark:hover:bg-white/10 dark:hover:text-gray-300"
      >
        ← Anterior
      </button>
      <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
        {currentPage + 1} / {totalPages}
      </span>
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages - 1}
        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-gray-400 transition-all hover:bg-white/50 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed dark:text-gray-500 dark:hover:bg-white/10 dark:hover:text-gray-300"
      >
        Siguiente →
      </button>
    </div>
  );
}

type Filter = "all" | "pending" | "completed";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Todas" },
  { key: "pending", label: "Pendientes" },
  { key: "completed", label: "Completadas" },
];

export default function TodosPage() {
  const { todos, addTodo } = useTodos();
  const [filter, setFilter] = useState<Filter>("all");
  const [pendingPage, setPendingPage] = useState(0);
  const [completedPage, setCompletedPage] = useState(0);

  const pending = todos.filter((t) => !t.done);
  const completed = todos.filter((t) => t.done);

  const filteredTodos =
    filter === "all" ? todos : filter === "pending" ? pending : completed;

  const totalPages = Math.ceil(filteredTodos.length / ITEMS_PER_PAGE);
  const [page, setPage] = useState(0);

  const currentSlice = filteredTodos.slice(
    page * ITEMS_PER_PAGE,
    (page + 1) * ITEMS_PER_PAGE
  );

  // Reiniciar página si la actual ya no existe (ej. al eliminar)
  useEffect(() => {
    if (page >= totalPages && totalPages > 0) {
      setPage(totalPages - 1);
    }
  }, [filteredTodos.length, page, totalPages]);

  // Reiniciar página al cambiar filtro
  useEffect(() => {
    setPage(0);
  }, [filter]);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-8">
      {/* Encabezado */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-800 dark:text-gray-100">
            Mis tareas
          </h1>
          <p className="mt-0.5 text-sm text-gray-400 dark:text-gray-500">
            {todos.length === 0
              ? "Aún no tienes tareas. ¡Agrega una!"
              : `${pending.length} pendiente${pending.length !== 1 ? "s" : ""} · ${completed.length} completada${completed.length !== 1 ? "s" : ""}`}
          </p>
        </div>

        {/* Contador decorativo */}
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/60 shadow-sm backdrop-blur-sm dark:bg-white/5">
          <span className="text-2xl font-black text-gray-700 dark:text-gray-200">
            {todos.length}
          </span>
        </div>
      </div>

      {/* Formulario para agregar */}
      <div className="mb-4 rounded-2xl bg-white/50 p-5 shadow-sm backdrop-blur-sm dark:bg-white/5">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
          Nueva tarea
        </h2>
        <TodoForm onSubmit={addTodo} />
      </div>

      {/* Filtros */}
      <div className="mb-6 flex gap-2">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
              filter === key
                ? "bg-gradient-to-r from-pink-400 to-rose-400 text-white shadow-sm dark:from-indigo-500 dark:to-purple-500"
                : "bg-white/50 text-gray-400 hover:bg-white/80 hover:text-gray-600 dark:bg-white/5 dark:text-gray-500 dark:hover:bg-white/10 dark:hover:text-gray-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Lista de tareas filtradas */}
      {filteredTodos.length > 0 ? (
        <section>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
            {filter === "all"
              ? `Todas (${todos.length})`
              : filter === "pending"
              ? `Pendientes (${pending.length})`
              : `Completadas (${completed.length})`}
          </h2>
          <div className="flex flex-col gap-3">
            {currentSlice.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </div>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </section>
      ) : (
        /* Estado vacío */
        <div className="mt-8 flex flex-1 flex-col items-center justify-center text-center">
          <span className="text-6xl">📋</span>
          <p className="mt-4 text-base font-medium text-gray-400 dark:text-gray-500">
            {filter === "all"
              ? "No hay tareas todavía"
              : filter === "pending"
              ? "¡No tienes tareas pendientes! 🎉"
              : "Aún no has completado ninguna tarea"}
          </p>
          <p className="mt-1 text-sm text-gray-300 dark:text-gray-600">
            {filter === "all"
              ? "Escribe arriba y empieza a organizar tu día"
              : filter === "pending"
              ? "Agrega una nueva tarea arriba"
              : "¡Sigue así, marca tus logros!"}
          </p>
        </div>
      )}
    </div>
  );
}
