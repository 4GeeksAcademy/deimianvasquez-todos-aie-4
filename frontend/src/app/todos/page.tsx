"use client";

import { useEffect, useState } from "react";
import { useTodos, Filter } from "@/context/TodoContext";
import TodoForm from "@/components/TodoForm";
import TodoItem from "@/components/TodoItem";
import { ExportJob, fetchExportJob, getExportCsvUrl, getExportJobDownloadUrl, startExportJob } from "@/services/api";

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
        disabled={currentPage === 1}
        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-gray-400 transition-all hover:bg-white/50 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed dark:text-gray-500 dark:hover:bg-white/10 dark:hover:text-gray-300"
      >
        ← Anterior
      </button>
      <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
        {currentPage} / {totalPages}
      </span>
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-gray-400 transition-all hover:bg-white/50 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed dark:text-gray-500 dark:hover:bg-white/10 dark:hover:text-gray-300"
      >
        Siguiente →
      </button>
    </div>
  );
}

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Todas" },
  { key: "pending", label: "Pendientes" },
  { key: "completed", label: "Completadas" },
];

export default function TodosPage() {
  const [exporting, setExporting] = useState(false);
  const [exportJob, setExportJob] = useState<ExportJob | null>(null);
  const [startingExport, setStartingExport] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const jobId = exportJob?.jobId;
  const {
    todos,
    currentPage,
    totalPages,
    filter,
    loading,
    totalCount,
    pendingCount,
    completedCount,
    setFilter,
    setPage,
    addTodo,
  } = useTodos();

  useEffect(() => {
    if (!jobId) return;

    let active = true;
    let timer: number;

    const poll = async () => {
      try {
        const job = await fetchExportJob(jobId);
        if (!active) return;
        setExportJob(job);
        if (job.status === "queued" || job.status === "running") {
          timer = window.setTimeout(poll, 1500);
        }
      } catch (error) {
        if (!active) return;
        setExportError(error instanceof Error ? error.message : "Error al consultar la exportación");
        setExportJob((job) => job ? { ...job, status: "failed" } : job);
      }
    };

    timer = window.setTimeout(poll, 1500);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [jobId]);

  const handleBackgroundExport = async () => {
    setStartingExport(true);
    setExportError(null);
    setExportJob(null);
    try {
      setExportJob(await startExportJob());
    } catch (error) {
      setExportError(error instanceof Error ? error.message : "Error al iniciar la exportación");
    } finally {
      setStartingExport(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch(getExportCsvUrl(filter));
      if (!res.ok) throw new Error("Error al exportar");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tareas_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-8">
      {/* Encabezado */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-800 dark:text-gray-100">
            Mis tareas
          </h1>
          <p className="mt-0.5 text-sm text-gray-400 dark:text-gray-500">
            {totalCount === 0
              ? "Aún no tienes tareas. ¡Agrega una!"
              : `${pendingCount} pendiente${pendingCount !== 1 ? "s" : ""} · ${completedCount} completada${completedCount !== 1 ? "s" : ""}`}
          </p>
        </div>

        {/* Contador decorativo */}
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/60 shadow-sm backdrop-blur-sm dark:bg-white/5">
          <span className="text-2xl font-black text-gray-700 dark:text-gray-200">
            {totalCount}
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

      {/* Botón exportar CSV */}
      <div className="mb-6 flex flex-wrap items-center justify-end gap-2">
        <button
          onClick={handleExport}
          disabled={exporting}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider shadow-sm transition-all ${
            exporting
              ? "cursor-wait bg-gray-200 text-gray-300 dark:bg-gray-700 dark:text-gray-600"
              : "bg-white/50 text-gray-400 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-white/5 dark:text-gray-500 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-400"
          }`}
        >
          {exporting ? (
            <>
              <svg className="h-4 w-4 animate-spin" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
              </svg>
              Exportando…
            </>
          ) : (
            <>
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              Exportar CSV
            </>
          )}
        </button>
        <button
          onClick={handleBackgroundExport}
          disabled={startingExport || exportJob?.status === "queued" || exportJob?.status === "running"}
          className="inline-flex items-center gap-2 rounded-xl bg-white/50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-400 shadow-sm transition-all hover:bg-emerald-50 hover:text-emerald-600 disabled:cursor-wait disabled:opacity-50 dark:bg-white/5 dark:text-gray-500 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-400"
        >
          Exportar en segundo plano
        </button>
        <div className="w-full text-right text-sm text-gray-500 dark:text-gray-400" role="status" aria-live="polite">
          {startingExport && "Iniciando exportación..."}
          {exportJob?.status === "queued" && "Exportación en cola"}
          {exportJob?.status === "running" && "Exportación en curso"}
          {exportJob?.status === "completed" && (
            <a className="font-semibold text-emerald-600 underline dark:text-emerald-400" href={getExportJobDownloadUrl(exportJob.jobId)}>
              Descargar CSV
            </a>
          )}
          {exportJob?.status === "failed" && (exportError || exportJob.error || "La exportación ha fallado")}
          {!exportJob && exportError}
        </div>
      </div>

      {/* Lista de tareas */}
      {loading ? (
        <div className="mt-8 flex flex-1 items-center justify-center">
          <p className="text-sm text-gray-400 dark:text-gray-500">Cargando…</p>
        </div>
      ) : todos.length > 0 ? (
        <section>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
            {filter === "all"
              ? `Todas (${totalCount})`
              : filter === "pending"
              ? `Pendientes (${pendingCount})`
              : `Completadas (${completedCount})`}
          </h2>
          <div className="flex flex-col gap-3">
            {todos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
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
