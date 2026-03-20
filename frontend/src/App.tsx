import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';

// Lazy load pages (future-proof, even if only DashboardPage exists for now)
const DashboardPage = lazy(() => import('./pages/DashboardPage'));

// Layout component
function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-blue-900 text-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold tracking-tight">
            DistroViz
          </Link>
          <nav className="space-x-4">
            <Link to="/" className="hover:underline">Dashboard</Link>
            {/* Future nav items here */}
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-6">
        {children}
      </main>
      <footer className="bg-blue-900 text-white text-center py-3 text-sm mt-auto">
        &copy; {new Date().getFullYear()} DistroViz. All rights reserved.
      </footer>
    </div>
  );
}

// Error boundary for async/lazy loading
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: any, info: any) {
    // Log error to monitoring service if needed
    // eslint-disable-next-line no-console
    console.error('ErrorBoundary caught:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="text-center text-red-600 mt-10">
          <h2 className="text-2xl font-semibold mb-2">Something went wrong.</h2>
          <p>Please reload the page or contact support.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

const App: React.FC = () => {
  return (
    <Router>
      <ErrorBoundary>
        <AppLayout>
          <Suspense fallback={<div className="text-center py-10 text-lg">Loading...</div>}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              {/* 404 fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AppLayout>
      </ErrorBoundary>
    </Router>
  );
};

export default App;
