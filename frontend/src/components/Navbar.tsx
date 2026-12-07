"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/todos", label: "Tareas" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-white/20 bg-white/60 backdrop-blur-lg dark:border-gray-700/30 dark:bg-gray-900/60">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
        {/* Logo / Marca */}
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-gray-800 transition-all hover:opacity-80 dark:text-gray-100"
        >
          <span className="text-2xl">📋</span>
          <span className="bg-gradient-to-r from-pink-400 to-sky-400 bg-clip-text text-transparent">
            Todo App
          </span>
        </Link>

        {/* Menú */}
        <ul className="flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-pink-400 to-rose-400 text-white shadow-sm dark:from-indigo-500 dark:to-purple-500"
                      : "text-gray-500 hover:bg-white/50 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-gray-200"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
