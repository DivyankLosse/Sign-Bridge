import React from 'react';
import { Link } from 'react-router-dom';

const navItems = [
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Translator', to: '/translator' },
  { label: 'Learn', to: '/learn' },
  { label: 'Support', to: '/support' },
];

export function BrandLogo({ compact = false }) {
  return (
    <Link className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-headline text-xl text-ink" to="/">
      <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-primary" />
      {!compact && <span>Sign Bridge</span>}
    </Link>
  );
}

export function MarketingNav({ active }) {
  return (
    <header className="sticky top-0 z-50 border-b border-outline bg-background/95 backdrop-blur">
      <nav aria-label="Main navigation" className="section-container flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
        <BrandLogo />
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
          {navItems.map((item) => (
            <li key={item.label} className="shrink-0">
              {item.href ? (
                <a className="rounded hover:text-ink" href={item.href}>
                  {item.label}
                </a>
              ) : (
                <Link
                  aria-current={item.label === active ? 'page' : undefined}
                  className={`rounded hover:text-ink ${item.label === active ? 'text-ink underline underline-offset-4' : ''}`}
                  to={item.to}
                >
                  {item.label}
                </Link>
              )}
            </li>
          ))}
          <li className="shrink-0">
            <Link className="rounded font-semibold text-ink hover:text-primary" to="/login">
              Sign in
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-outline bg-surface-container-low">
      <div className="section-container flex flex-col gap-6 py-10 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <div className="max-w-sm space-y-2">
          <BrandLogo />
          <p className="leading-6">A sign language translation project. Accuracy and status are listed on the home page.</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3">
          <Link className="rounded hover:text-ink" to="/support">
            Support
          </Link>
          <Link className="rounded hover:text-ink" to="/login">
            Sign in
          </Link>
          <Link className="rounded hover:text-ink" to="/signup">
            Create account
          </Link>
        </nav>
      </div>
    </footer>
  );
}
