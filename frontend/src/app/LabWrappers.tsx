import { Navigate, useNavigate, useParams } from 'react-router-dom';
import Lab1App from '../labs/lab1/App';
import Lab2App from '../labs/lab2/App';
import Lab3App from '../labs/lab3/App';
import Lab4App from '../labs/lab4/App';
import Lab5App from '../labs/lab5/App';
import type { AppRoute as Lab1Route } from '../labs/lab1/types';
import type { WorkspaceSection as Lab2Section } from '../labs/lab2/types';
import type { ScreenId as Lab3Screen } from '../labs/lab3/types';
import type { ViewId as Lab4View } from '../labs/lab4/types/structuralab';
import type { RouteId as Lab5Route } from '../labs/lab5/types';
import {
  LAB1_ROUTES,
  LAB2_SECTIONS,
  LAB3_SCREENS,
  LAB4_VIEWS,
  LAB5_ROUTES,
} from '../navigation/labsRegistry';

interface SharedThemeProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Lab1RouteWrapper({ isDark, onToggleTheme }: SharedThemeProps) {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();

  if (!section) {
    return <Navigate to="/lab1/lab-structural" replace />;
  }
  const activeRoute = LAB1_ROUTES.includes(section as Lab1Route)
    ? (section as Lab1Route)
    : null;
  if (!activeRoute) {
    return <Navigate to="/lab1/dashboard" replace />;
  }

  return (
    <Lab1App
      isDark={isDark}
      onToggleTheme={onToggleTheme}
      activeRoute={activeRoute}
      onNavigateRoute={(next) => navigate(`/lab1/${next}`)}
    />
  );
}

export function Lab2RouteWrapper({ isDark, onToggleTheme }: SharedThemeProps) {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();

  if (!section) {
    return <Navigate to="/lab2/geotech" replace />;
  }
  const activeSection = LAB2_SECTIONS.includes(section as Lab2Section)
    ? (section as Lab2Section)
    : null;
  if (!activeSection) {
    return <Navigate to="/lab2/geotech" replace />;
  }

  return (
    <Lab2App
      isDark={isDark}
      onToggleTheme={onToggleTheme}
      activeSection={activeSection}
      onSelectSection={(next) => navigate(`/lab2/${next}`)}
    />
  );
}

export function Lab3RouteWrapper({ isDark, onToggleTheme }: SharedThemeProps) {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();

  if (!section) {
    return <Navigate to="/lab3/adaptive-hub" replace />;
  }
  const activeScreen = LAB3_SCREENS.includes(section as Lab3Screen)
    ? (section as Lab3Screen)
    : null;
  if (!activeScreen) {
    return <Navigate to="/lab3/adaptive-hub" replace />;
  }

  return (
    <Lab3App
      isDark={isDark}
      onToggleTheme={onToggleTheme}
      activeScreen={activeScreen}
      onSelectScreen={(next) => navigate(`/lab3/${next}`)}
    />
  );
}

export function Lab4RouteWrapper({ isDark, onToggleTheme }: SharedThemeProps) {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();

  if (!section) {
    return <Navigate to="/lab4/dashboard" replace />;
  }
  const activeView = LAB4_VIEWS.includes(section as Lab4View)
    ? (section as Lab4View)
    : null;
  if (!activeView) {
    return <Navigate to="/lab4/dashboard" replace />;
  }

  return (
    <Lab4App
      isDark={isDark}
      onToggleTheme={onToggleTheme}
      activeView={activeView}
      onSelectView={(next) => navigate(`/lab4/${next}`)}
    />
  );
}

export function Lab5RouteWrapper({ isDark, onToggleTheme }: SharedThemeProps) {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();

  if (!section) {
    return <Navigate to="/lab5/researcher-dashboard" replace />;
  }
  const activeRoute = LAB5_ROUTES.includes(section as Lab5Route)
    ? (section as Lab5Route)
    : null;
  if (!activeRoute) {
    return <Navigate to="/lab5/researcher-dashboard" replace />;
  }

  return (
    <Lab5App
      isDark={isDark}
      onToggleTheme={onToggleTheme}
      activeRoute={activeRoute}
      onNavigateRoute={(next) => navigate(`/lab5/${next}`)}
    />
  );
}
