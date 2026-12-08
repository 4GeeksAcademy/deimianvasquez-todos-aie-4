"use client";

import { createContext, useContext, useCallback, useEffect, useState } from "react";
import * as api from "@/services/api";

export type Filter = "all" | "pending" | "completed";

interface TodoContextType {
  /** Tareas de la página actual (según filtro) */
  todos: api.Todo[];
  /** Página actual (empieza en 1) */
  currentPage: number;
  /** Total de páginas según filtro actual */
  totalPages: number;
  /** Filtro activo */
  filter: Filter;
  /** Cargando… */
  loading: boolean;
  /** Total de tareas (sin filtro) */
  totalCount: number;
  /** Total de tareas pendientes */
  pendingCount: number;
  /** Total de tareas completadas */
  completedCount: number;
  setFilter: (filter: Filter) => void;
  setPage: (page: number) => void;
  addTodo: (title: string) => Promise<void>;
  deleteTodo: (id: number) => Promise<void>;
  editTodo: (id: number, title: string) => Promise<void>;
  toggleDone: (id: number) => Promise<void>;
}

const TodoContext = createContext<TodoContextType | undefined>(undefined);

export function TodoProvider({ children }: { children: React.ReactNode }) {
  const [todos, setTodos] = useState<api.Todo[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [filter, setFilter] = useState<Filter>("all");
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // ── Cargar tareas + conteos ─────────────────────────────
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [data, countRes, pendingRes, completedRes] = await Promise.all([
        api.fetchTodos(currentPage, filter),
        api.fetchCount(filter),
        api.fetchCount("pending"),
        api.fetchCount("completed"),
      ]);
      setTodos(data);
      setTotalPages(countRes.pages);
      setTotalCount(countRes.total);
      setPendingCount(pendingRes.total);
      setCompletedCount(completedRes.total);
    } catch (err) {
      console.error("Error al cargar datos:", err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, filter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Cambiar filtro (resetea página a 1) ─────────────────
  const handleSetFilter = (newFilter: Filter) => {
    setFilter(newFilter);
    setCurrentPage(1);
  };

  // ── CRUD ────────────────────────────────────────────────
  const addTodo = async (title: string) => {
    await api.createTodo(title);
    await loadData();
  };

  const deleteTodo = async (id: number) => {
    await api.deleteTodo(id);
    await loadData();
  };

  const editTodo = async (id: number, title: string) => {
    await api.updateTodo(id, { title });
    await loadData();
  };

  const toggleDone = async (id: number) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;
    await api.updateTodo(id, { done: !todo.done });
    await loadData();
  };

  return (
    <TodoContext.Provider
      value={{
        todos,
        currentPage,
        totalPages,
        filter,
        loading,
        totalCount,
        pendingCount,
        completedCount,
        setFilter: handleSetFilter,
        setPage: setCurrentPage,
        addTodo,
        deleteTodo,
        editTodo,
        toggleDone,
      }}
    >
      {children}
    </TodoContext.Provider>
  );
}

export function useTodos() {
  const ctx = useContext(TodoContext);
  if (!ctx) throw new Error("useTodos must be used within a TodoProvider");
  return ctx;
}
