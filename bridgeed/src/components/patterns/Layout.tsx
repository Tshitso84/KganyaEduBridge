import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { GraduationCap, BookOpen, Users, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useAppStore } from '../../stores/appStore';
import { Button } from '../primitives/Button';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';

interface LayoutProps {
  children: ReactNode;
}

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/resources', label: 'Resources', icon: BookOpen },
  { path: '/tutoring', label: 'Tutoring', icon: Users }
];

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const { user, school, logout } = useAppStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    if (latest > previous && latest > 50) {
      setNavVisible(false);
    } else {
      setNavVisible(true);
    }
  });

  return (
    <div className="min-h-screen bg-surface">
      {/* Navbar */}
      <motion.header 
        initial={{ y: 0 }}
        animate={{ y: navVisible ? 0 : -80 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="bg-surface-container fixed top-0 inset-x-0 z-40 border-b border-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 shadow-ambient">
              <img src="/logo_v2.svg" alt="Logo" className="w-5 h-5 brightness-0 invert" />
            </div>
            <div className="flex flex-col -gap-1">
              <span className="text-lg font-serif font-bold tracking-tight text-primary leading-none">Kganya</span>
              <span className="text-[10px] font-mono tracking-widest text-secondary uppercase font-bold">Edu Bridge</span>
            </div>
          </Link>
          
          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* User Menu */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-primary">
                {user?.first_name} {user?.last_name}
              </p>
              <p className="text-xs text-on-surface-variant">{school?.name}</p>
            </div>
            <button
              onClick={logout}
              className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container-low rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
            
            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-on-surface-variant"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        
        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-outline-variant bg-surface-container px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </motion.header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 pt-24">
        {children}
      </main>
    </div>
  );
}