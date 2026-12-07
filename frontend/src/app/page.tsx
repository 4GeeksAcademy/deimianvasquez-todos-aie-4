export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      {/* Ilustración decorativa */}
      <div className="mb-8 flex items-center justify-center gap-3">
        <span className="text-6xl">📝</span>
        <span className="text-6xl">✨</span>
        <span className="text-6xl">🎯</span>
      </div>

      <h1 className="mb-4 text-5xl font-extrabold tracking-tight text-gray-800 dark:text-gray-100">
        Bienvenido a tu{" "}
        <span className="bg-gradient-to-r from-pink-400 to-sky-400 bg-clip-text text-transparent">
          Todo App
        </span>
      </h1>

      <p className="mb-8 max-w-md text-lg leading-relaxed text-gray-500 dark:text-gray-400">
        Organiza tus tareas de forma fácil y divertida. Usa el menú de arriba
        para ir a tus tareas y empezar a organizar tu día.
      </p>

      {/* Cards decorativas */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white/60 p-5 shadow-sm backdrop-blur-sm dark:bg-white/5">
          <span className="text-3xl">➕</span>
          <h3 className="mt-2 text-sm font-bold text-gray-700 dark:text-gray-200">Agregar</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500">Crea tareas al instante</p>
        </div>
        <div className="rounded-2xl bg-white/60 p-5 shadow-sm backdrop-blur-sm dark:bg-white/5">
          <span className="text-3xl">✏️</span>
          <h3 className="mt-2 text-sm font-bold text-gray-700 dark:text-gray-200">Editar</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500">Modifica cuando quieras</p>
        </div>
        <div className="rounded-2xl bg-white/60 p-5 shadow-sm backdrop-blur-sm dark:bg-white/5">
          <span className="text-3xl">✅</span>
          <h3 className="mt-2 text-sm font-bold text-gray-700 dark:text-gray-200">Completar</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500">Marca tus logros</p>
        </div>
      </div>
    </div>
  );
}
