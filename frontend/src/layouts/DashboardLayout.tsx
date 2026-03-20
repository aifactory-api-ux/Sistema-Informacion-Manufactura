import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const navLinks = [
  { to: '/', label: 'Dashboard' },
  // Future nav items can be added here
];

function classNames(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const location = useLocation();
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-blue-900 text-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold tracking-tight">
            DistroViz
          </Link>
          <nav className="space-x-4">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={classNames(
                  'hover:underline',
                  location.pathname === link.to ? 'font-semibold underline' : ''
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-6 w-full">
        {children}
      </main>
      <footer className="bg-blue-900 text-white text-center py-3 text-sm mt-auto">
        &copy; {new Date().getFullYear()} DistroViz. All rights reserved.
      </footer>
    </div>
  );
};

export default DashboardLayout;
