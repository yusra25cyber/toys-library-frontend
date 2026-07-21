import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Avatar } from './ui/Avatar';
import { Button } from './ui/Button';
import { Menu, X } from 'lucide-react';

const navItems = [
  { path: '/', label: 'Home' },
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/classes', label: 'Classes' },
  { path: '/students', label: 'Students' },
  { path: '/toy-types', label: 'Toys' },
  { path: '/sessions', label: 'Sessions' },
  { path: '/memories', label: 'Memories' },
  { path: '/feedback', label: 'Feedback' },
];

const adminNavItems = [
  { path: '/reports', label: 'Reports' },
  { path: '/print', label: 'Print' },
  { path: '/admin/users', label: 'Users' },
  { path: '/admin-requests', label: 'Requests' },
  { path: '/audit-log', label: 'Audit Log' },
];

function NavLink({ to, label, active, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`no-underline relative px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
        active
          ? 'bg-primary-light text-primary shadow-sm'
          : 'text-text-body hover:bg-page hover:text-text-heading'
      }`}
    >
      {label}
    </Link>
  );
}

function MobileNavLink({ to, label, active, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`no-underline block px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
        active
          ? 'bg-primary-light text-primary border-l-3 border-primary ml-0'
          : 'text-text-body hover:bg-page hover:text-text-heading ml-0'
      }`}
    >
      {label}
    </Link>
  );
}

export function Navbar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const mainNav = navItems.filter(item => !item.roles || item.roles.includes(user?.role));

  return (
    <nav className="bg-surface/95 backdrop-blur-sm border-b border-border sticky top-0 z-50 print:hidden shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          <Link to="/dashboard" className="no-underline flex items-center gap-2 shrink-0">
            <span className="text-base font-bold bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent tracking-tight">Toys Library</span>
          </Link>

          <div className="hidden lg:flex items-center gap-0.5 ml-6">
            {mainNav.map((item) => (
              <NavLink key={item.path} to={item.path} label={item.label} active={isActive(item.path)} />
            ))}
            {user?.role === 'admin' && (
              <div className="flex items-center gap-0.5 ml-2 pl-2 border-l border-border">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted mr-1">Admin</span>
                {adminNavItems.map((item) => (
                  <NavLink key={item.path} to={item.path} label={item.label} active={isActive(item.path)} />
                ))}
              </div>
            )}
          </div>

          <div className="hidden lg:flex items-center gap-2 ml-auto">
            {user && (
              <>
                <Link to="/profile" className="no-underline flex items-center gap-2.5 hover:opacity-80 transition-opacity px-2 py-1 rounded-lg hover:bg-page">
                  <Avatar src={user.avatar} name={user.name} seed={user._id} size="sm" shape="circle" />
                  <div className="text-left">
                    <p className="text-sm font-semibold text-text-heading leading-tight">{user.name}</p>
                    <p className="text-[11px] text-text-muted capitalize leading-tight">{user.role}</p>
                  </div>
                </Link>
                <div className="w-px h-6 bg-border mx-1" />
                <Button variant="ghost" size="sm" onClick={logout}>
                  Logout
                </Button>
              </>
            )}
          </div>

          <button
            className="lg:hidden p-2 text-text-body hover:bg-page rounded-lg cursor-pointer transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-border bg-surface shadow-lg max-h-[80vh] overflow-y-auto" style={{ animation: 'fadeIn 0.15s ease-out' }}>
          <div className="px-4 py-2 space-y-0.5">
            {mainNav.map((item) => (
              <MobileNavLink key={item.path} to={item.path} label={item.label} active={isActive(item.path)} onClick={() => setMenuOpen(false)} />
            ))}
            {user?.role === 'admin' && (
              <>
                <div className="flex items-center gap-2 px-3 pt-3 pb-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">Admin</span>
                  <div className="flex-1 h-px bg-border" />
                </div>
                {adminNavItems.map((item) => (
                  <MobileNavLink key={item.path} to={item.path} label={item.label} active={isActive(item.path)} onClick={() => setMenuOpen(false)} />
                ))}
              </>
            )}
          </div>
          {user && (
            <div className="border-t border-border px-4 py-3">
              <Link to="/profile" onClick={() => setMenuOpen(false)} className="no-underline flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-page mb-2 transition-colors">
                <Avatar src={user.avatar} name={user.name} seed={user._id} size="sm" shape="circle" />
                <div>
                  <p className="text-sm font-semibold text-text-heading">{user.name}</p>
                  <p className="text-xs text-text-muted capitalize">{user.role}</p>
                </div>
              </Link>
              <Button variant="ghost" size="sm" className="w-full justify-start" onClick={logout}>
                Logout
              </Button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
