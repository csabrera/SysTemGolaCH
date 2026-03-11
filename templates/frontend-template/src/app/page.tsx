"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:6001";

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved) {
      setTheme(saved);
      document.documentElement.setAttribute("data-theme", saved);
    }

    const token = localStorage.getItem("token");
    if (token) {
      fetch(`${API_URL}/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => r.json())
        .then(setMetrics)
        .catch(console.error);
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.setAttribute("data-theme", next);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--bg-primary)" }}>
      {/* Header */}
      <header
        className="h-16 flex items-center justify-between px-6"
        style={{ backgroundColor: "var(--bg-secondary)", borderBottom: "1px solid var(--border-color)" }}
      >
        <h1 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
          {"{{SYSTEM_NAME}}"}
        </h1>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg cursor-pointer"
            style={{ color: "var(--text-secondary)" }}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/";
            }}
            className="text-sm cursor-pointer"
            style={{ color: "var(--text-muted)" }}
          >
            Cerrar sesion
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            className="rounded-xl p-6"
            style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)", borderWidth: "1px" }}
          >
            <h3 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
              Dashboard
            </h3>
            <p className="text-sm mt-2" style={{ color: "var(--text-secondary)" }}>
              {metrics?.metrics?.message || "Cargando metricas..."}
            </p>
          </div>
        </div>

        <p className="mt-8 text-sm" style={{ color: "var(--text-muted)" }}>
          Este es el template base. Personalizar segun las necesidades del sistema.
        </p>
      </main>
    </div>
  );
}
