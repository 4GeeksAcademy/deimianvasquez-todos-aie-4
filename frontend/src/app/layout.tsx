import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { TodoProvider } from "@/context/TodoContext";
import Navbar from "@/components/Navbar";
import ThemeToggle from "@/components/ThemeToggle";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Todo App",
  description: "Una aplicación de tareas simple y colorida",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-gradient-to-br from-pink-100 via-yellow-50 to-sky-100 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950">
        <ThemeProvider>
          <TodoProvider>
            <Navbar />
            {children}
            <ThemeToggle />
          </TodoProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
