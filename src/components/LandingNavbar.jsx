import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { Menu, X } from 'lucide-react';

const publicLinks = [
  { href: '#about', label: 'About' },
  { href: '#features', label: 'Features' },
  { href: '#guides', label: 'Guides' },
  { href: '#faq', label: 'FAQ' },
  { href: '#contact', label: 'Contact' },
];

export function LandingNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-surface/95 backdrop-blur-sm shadow-sm border-b border-border'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="no-underline flex items-center gap-2 shrink-0">
            <span className="text-base font-bold bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent tracking-tight">Toys Library</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {publicLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="no-underline px-3 py-1.5 rounded-lg text-sm font-medium text-text-body hover:bg-surface/60 hover:text-text-heading transition-all duration-150"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <Link to="/" className="no-underline">
                  <Button variant="ghost" size="sm">Home</Button>
                </Link>
                <Link to="/dashboard" className="no-underline">
                  <Button variant="secondary" size="sm">Dashboard</Button>
                </Link>
                <Link to="/profile" className="no-underline">
                  <Button variant="ghost" size="sm">Profile</Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={logout}>Logout</Button>
              </>
            ) : (
              <>
                <Link to="/login" className="no-underline">
                  <Button variant="ghost" size="sm">Login</Button>
                </Link>
                <Link to="/register" className="no-underline">
                  <Button size="sm">Register</Button>
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 text-text-body hover:bg-surface/60 rounded-lg cursor-pointer transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-border bg-surface shadow-lg" style={{ animation: 'fadeIn 0.15s ease-out' }}>
          <div className="px-4 py-3 space-y-1">
            {publicLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-text-body hover:bg-page hover:text-text-heading transition-colors no-underline"
              >
                {link.label}
              </a>
            ))}
            <div className="border-t border-border my-2" />
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-primary hover:bg-primary-light transition-colors no-underline">Dashboard</Link>
                <Link to="/profile" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-text-body hover:bg-page transition-colors no-underline">Profile</Link>
                <button onClick={() => { logout(); setMenuOpen(false); }} className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-text-body hover:bg-page transition-colors cursor-pointer">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-text-body hover:bg-page transition-colors no-underline">Login</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-primary hover:bg-primary-light transition-colors no-underline">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
