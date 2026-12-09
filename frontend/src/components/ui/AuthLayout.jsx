import React from 'react';
import { Link } from 'react-router-dom';
import Card from './Card';
import { BrandLogo, SiteFooter } from './PageChrome';

export default function AuthLayout({
  title,
  description,
  stat,
  children,
  footerLink,
}) {
  return (
    <div className="paper flex min-h-screen flex-col">
      <header className="section-container flex h-20 items-center justify-between">
        <BrandLogo />
        <Link className="rounded text-sm font-semibold text-muted hover:text-ink" to="/">
          Back to home
        </Link>
      </header>

      <main className="section-container grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1fr_26rem]">
        <section className="max-w-xl space-y-6">
          <h1 className="text-balance font-headline text-5xl leading-[1.05] tracking-tight text-ink md:text-7xl">
            {title}
          </h1>
          <p className="text-base leading-7 text-muted md:text-lg">{description}</p>
          {stat && (
            <dl className="grid max-w-lg grid-cols-2 gap-6 border-t border-outline pt-6 sm:grid-cols-3">
              {stat.map((item) => (
                <div key={item.label}>
                  <dt className="text-sm text-muted">{item.label}</dt>
                  <dd className="mt-1 font-headline text-2xl text-ink">{item.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <section>
          <Card className="p-6 sm:p-8">
            {children}
            {footerLink && (
              <p className="mt-8 border-t border-outline pt-6 text-center text-sm text-muted">
                {footerLink.copy}{' '}
                <Link className="rounded font-semibold text-primary underline underline-offset-4 hover:text-primary-strong" to={footerLink.to}>
                  {footerLink.label}
                </Link>
              </p>
            )}
          </Card>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
