"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

const ThemeContext = createContext({
  theme: "light",
  resolvedTheme: "light",
  setTheme: () => {},
});

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("light");
  const [resolvedTheme, setResolvedTheme] = useState("light");

  const applyTheme = useCallback((targetTheme) => {
    const root = document.getElementById("admin-root") || document.querySelector(".admin-root");
    const resolved = targetTheme === "dark" ? "dark" : "light";
    setResolvedTheme(resolved);

    if (root) {
      root.setAttribute("data-theme", resolved);
    }
  }, []);

  // Read stored preference on mount (default to light, reset old dark cache)
  useEffect(() => {
    try {
      const v = localStorage.getItem("admin-theme-v2");
      if (!v) {
        localStorage.setItem("admin-theme-v2", "true");
        localStorage.setItem("admin-theme", "light");
        setThemeState("light");
        applyTheme("light");
        return;
      }
      const stored = localStorage.getItem("admin-theme");
      if (stored === "dark") {
        setThemeState("dark");
        applyTheme("dark");
      } else {
        setThemeState("light");
        applyTheme("light");
      }
    } catch {
      applyTheme("light");
    }
  }, [applyTheme]);

  const setTheme = (nextTheme) => {
    const normalized = nextTheme === "dark" ? "dark" : "light";
    setThemeState(normalized);
    try {
      localStorage.setItem("admin-theme-v2", "true");
      localStorage.setItem("admin-theme", normalized);
    } catch {
      // ignore quota / permission errors
    }
    applyTheme(normalized);
  };

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAdminTheme() {
  return useContext(ThemeContext);
}
