import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';

function normalizePath(pathname) {
  if (pathname === '/login') return '/login';
  if (pathname === '/register') return '/register';
  if (pathname === '/dashboard') return '/dashboard';
  return '/';
}

function AppShell() {
  const { user, loading } = useAuth();
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));

  const navigate = useCallback((nextPath, replace = false) => {
    const clean = normalizePath(nextPath);
    if (window.location.pathname !== clean) {
      if (replace) {
        window.history.replaceState({}, '', clean);
      } else {
        window.history.pushState({}, '', clean);
      }
    }
    setPath(clean);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    function handlePopState() {
      setPath(normalizePath(window.location.pathname));
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (loading) return;
    if (user && (path === '/login' || path === '/register')) {
      navigate('/dashboard', true);
    } else if (!user && path === '/dashboard') {
      navigate('/', true);
    }
  }, [user, loading, path, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="text-xs text-muted">Loading Sweety…</span>
      </div>
    );
  }

  if (user) {
    return <DashboardPage />;
  }

  if (path === '/login' || path === '/register') {
    return (
      <AuthPage
        initialMode={path === '/register' ? 'register' : 'login'}
        onModeChange={(nextMode) =>
          navigate(nextMode === 'register' ? '/register' : '/login', true)
        }
        onBackHome={() => navigate('/')}
      />
    );
  }

  return (
    <HomePage
      onNavigateAuth={(mode) => navigate(mode === 'register' ? '/register' : '/login')}
    />
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </MotionConfig>
  );
}
