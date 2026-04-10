import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useAppStore } from './stores/appStore';
import { Home } from './components/features/Home';
import { SchoolRegister } from './components/features/SchoolRegister';
import { Login } from './components/features/Login';
import { Resources } from './components/features/Resources';
import { Tutoring } from './components/features/Tutoring';
import { Dashboard } from './components/features/Dashboard';
import { Layout } from './components/patterns/Layout';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1
    }
  }
});

function AppContent() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const setOffline = useAppStore((s) => s.setOffline);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setOffline(false);
    };
    const handleOffline = () => {
      setIsOnline(false);
      setOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOffline]);

  return (
    <div className="min-h-screen bg-slate-50">
      {!isOnline && (
        <div className="bg-amber-500 text-white px-4 py-2 text-center text-sm">
          You're offline. Some features may be limited.
        </div>
      )}
      {isAuthenticated ? (
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/tutoring" element={<Tutoring />} />
            <Route path="/register" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      ) : (
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<SchoolRegister />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      )}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;