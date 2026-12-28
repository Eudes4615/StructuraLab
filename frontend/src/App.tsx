import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { GlobalLayout } from './layouts/GlobalLayout';
import { HomeHub } from './app/HomeHub';
import { GuidePage } from './app/GuidePage';
import { MvpBeamPage } from './app/MvpBeamPage';
import { NotFoundPage } from './app/NotFoundPage';
import {
  Lab1RouteWrapper,
  Lab2RouteWrapper,
  Lab3RouteWrapper,
  Lab4RouteWrapper,
  Lab5RouteWrapper,
} from './app/LabWrappers';

const THEME_STORAGE_KEY = 'structuralab-theme';

function loadInitialDark(): boolean {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light') return false;
    if (saved === 'dark') return true;
  } catch {
    // Ignore storage errors
  }
  return true;
}

export function AppRoutes() {
  const [isDark, setIsDark] = useState<boolean>(loadInitialDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  return (
    <GlobalLayout isDark={isDark} onToggleTheme={toggleTheme}>
      <Routes>
        <Route path="/" element={<HomeHub />} />
        <Route path="/guide" element={<GuidePage />} />
        <Route path="/mvp" element={<MvpBeamPage />} />
        <Route path="/lab1" element={<Lab1RouteWrapper isDark={isDark} onToggleTheme={toggleTheme} />} />
        <Route path="/lab1/:section" element={<Lab1RouteWrapper isDark={isDark} onToggleTheme={toggleTheme} />} />
        <Route path="/lab2" element={<Lab2RouteWrapper isDark={isDark} onToggleTheme={toggleTheme} />} />
        <Route path="/lab2/:section" element={<Lab2RouteWrapper isDark={isDark} onToggleTheme={toggleTheme} />} />
        <Route path="/lab3" element={<Lab3RouteWrapper isDark={isDark} onToggleTheme={toggleTheme} />} />
        <Route path="/lab3/:section" element={<Lab3RouteWrapper isDark={isDark} onToggleTheme={toggleTheme} />} />
        <Route path="/lab4" element={<Lab4RouteWrapper isDark={isDark} onToggleTheme={toggleTheme} />} />
        <Route path="/lab4/:section" element={<Lab4RouteWrapper isDark={isDark} onToggleTheme={toggleTheme} />} />
        <Route path="/lab5" element={<Lab5RouteWrapper isDark={isDark} onToggleTheme={toggleTheme} />} />
        <Route path="/lab5/:section" element={<Lab5RouteWrapper isDark={isDark} onToggleTheme={toggleTheme} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </GlobalLayout>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
