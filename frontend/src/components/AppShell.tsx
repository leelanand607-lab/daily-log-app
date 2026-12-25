import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { BarChart3, CalendarCheck, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Logo } from './Logo';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { to: '/planner', label: 'Planner', icon: CalendarCheck },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navContent = (
    <div className="flex flex-col h-full bg-black border-r border-[#222222]">
      <div className="h-16 px-6 flex items-center justify-between border-b border-[#222222]">
        <Logo to="/dashboard" size="md" />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="md:hidden text-[#9E9E9E] hover:text-white p-1"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-1">
        <p className="px-3 mb-3 text-[10px] font-mono uppercase tracking-[0.2em] text-[#9E9E9E]">
          Workspace
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-3 py-2.5 text-sm font-medium border transition-colors ${
                isActive
                  ? 'bg-[#111111] text-white border-[#222222]'
                  : 'text-[#9E9E9E] border-transparent hover:text-white hover:bg-[#111111]/60'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#FF1F2D]" />
                )}
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#FF1F2D]' : 'text-[#9E9E9E]'}`} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-[#222222] bg-[#080808]">
        <div className="mb-3 px-2">
          <p className="text-sm font-medium text-white truncate">{user?.uname}</p>
          <p className="text-xs font-mono text-[#9E9E9E] truncate">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-mono uppercase tracking-wider text-[#9E9E9E] border border-[#222222] hover:border-white hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* Desktop fixed left sidebar */}
      <aside className="hidden md:block fixed inset-y-0 left-0 w-60 z-30">
        {navContent}
      </aside>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="w-64 h-full">{navContent}</div>
          <div
            className="flex-1 bg-black/80"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-60">
        {/* Mobile top bar */}
        <header className="md:hidden sticky top-0 z-20 h-14 px-4 flex items-center justify-between bg-black border-b border-[#222222]">
          <Logo to="/dashboard" size="sm" />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="text-white p-1.5 border border-[#222222]"
            aria-label="Open navigation"
          >
            <Menu className="w-4 h-4" />
          </button>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
