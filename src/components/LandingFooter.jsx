import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';

export function LandingFooter() {
  return (
    <footer className="bg-surface/80 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link to="/" className="no-underline inline-block mb-3">
              <span className="text-base font-bold bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent tracking-tight">Toys Library</span>
            </Link>
            <p className="text-sm text-text-muted leading-relaxed max-w-xs">
              A digital platform built to support a toy library serving refugee children.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-text-heading mb-3">Navigation</h3>
            <ul className="space-y-2">
              {[
                { label: 'Home', to: '/' },
                { label: 'About', to: '/#about' },
                { label: 'Features', to: '/#features' },
                { label: 'Guides', to: '/#guides' },
                { label: 'FAQ', to: '/#faq' },
                { label: 'Contact', to: '/#contact' },
                { label: 'Dashboard', to: '/dashboard' },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-text-muted hover:text-primary transition-colors no-underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-text-heading mb-3">Repositories</h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://github.com/anomalyco/toys-library"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-primary transition-colors no-underline"
                >
                  <ExternalLink size={14} />
                  View on GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-6 text-center">
          <p className="text-xs text-text-muted">
            &copy; {new Date().getFullYear()} Toy Library Management System. Built to support refugee children and the communities that care for them.
          </p>
        </div>
      </div>
    </footer>
  );
}
