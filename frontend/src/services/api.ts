const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface Todo {
  id: number;
  title: string;
  done: boolean;
  created_at: string;
  updated_at: string;
}

export interface CountResponse {
  total: number;
  pages: number;
}

// ─── LISTAR ───────────────────────────────────────────────
export async function fetchTodos(
  page: number,
  status: string
): Promise<Todo[]> {
  const res = await fetch(`${API_URL}/todos/?page=${page}&status=${status}`);
  if (!res.ok) throw new Error("Error al obtener tareas");
  return res.json();
}

// ─── CONTAR ───────────────────────────────────────────────
export async function fetchCount(status: string): Promise<CountResponse> {
  const res = await fetch(`${API_URL}/todos/count?status=${status}`);
  if (!res.ok) throw new Error("Error al contar tareas");
  return res.json();
}

// ─── CREAR ────────────────────────────────────────────────
export async function createTodo(title: string): Promise<Todo> {
  const res = await fetch(`${API_URL}/todos/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error("Error al crear tarea");
  return res.json();
}

// ─── ACTUALIZAR ───────────────────────────────────────────
export async function updateTodo(
  id: number,
  data: { title?: string; done?: boolean }
): Promise<Todo> {
  const res = await fetch(`${API_URL}/todos/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar tarea");
  return res.json();
}

// ─── ELIMINAR ─────────────────────────────────────────────
export async function deleteTodo(id: number): Promise<void> {
  const res = await fetch(`${API_URL}/todos/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Error al eliminar tarea");
}

// ─── EXPORTAR CSV ─────────────────────────────────────────
export function getExportCsvUrl(status: string): string {
  return `${API_URL}/todos/export/csv?status=${status}`;
}
