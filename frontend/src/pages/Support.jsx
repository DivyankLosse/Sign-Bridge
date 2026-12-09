import React, { useState } from 'react';
import { Check, Mail, Send } from 'lucide-react';

import api from '../services/api';

const fieldClass =
    'w-full rounded-lg border border-outline bg-surface px-4 py-3 text-ink placeholder:text-subtle focus:border-primary focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary';

const Support = () => {
    const [form, setForm] = useState({
        name: '',
        email: '',
        message: '',
    });
    const [status, setStatus] = useState({ type: null, message: '' });
    const [submitting, setSubmitting] = useState(false);

    const updateField = (field) => (event) => {
        setForm((prev) => ({ ...prev, [field]: event.target.value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setStatus({ type: null, message: '' });

        try {
            await api.post('/support', form);
            setStatus({
                type: 'success',
                message: 'Your message was sent.',
            });
            setForm({ name: '', email: '', message: '' });
        } catch (error) {
            setStatus({
                type: 'error',
                message: error.response?.data?.detail || 'Unable to send your message right now.',
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-5xl animate-fade-in p-4 pb-24 md:p-8 md:pb-8">
            <header className="mb-10 space-y-3">
                <h1 className="font-headline text-4xl tracking-tight text-ink">Send a message to the team</h1>
                <p className="max-w-2xl text-lg leading-8 text-muted">
                    Report a bug, a wrong translation, or a question about the product.
                </p>
            </header>

            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
                <form onSubmit={handleSubmit} className="surface-panel rounded-xl p-6 sm:p-8">
                    <div className="grid gap-5 md:grid-cols-2">
                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-ink">Name</span>
                            <input
                                value={form.name}
                                onChange={updateField('name')}
                                required
                                autoComplete="name"
                                className={fieldClass}
                                placeholder="Alex Rivera"
                            />
                        </label>
                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-ink">Email</span>
                            <input
                                type="email"
                                value={form.email}
                                onChange={updateField('email')}
                                required
                                autoComplete="email"
                                className={fieldClass}
                                placeholder="you@example.com"
                            />
                        </label>
                    </div>

                    <label className="mt-5 block">
                        <span className="mb-2 block text-sm font-medium text-ink">Message</span>
                        <textarea
                            value={form.message}
                            onChange={updateField('message')}
                            required
                            rows={8}
                            className={fieldClass}
                            placeholder="Tell us what you were doing, what you expected, and what happened instead."
                        />
                    </label>

                    {status.message && (
                        <div
                            role="status"
                            className={`mt-5 flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
                                status.type === 'success'
                                    ? 'border-outline bg-surface-soft text-ink'
                                    : 'border-danger/40 bg-danger-soft text-danger'
                            }`}
                        >
                            {status.type === 'success' && <Check aria-hidden="true" className="h-4 w-4 text-primary" />}
                            {status.message}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-background shadow-lift transition hover:bg-primary-strong focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Send aria-hidden="true" className="h-4 w-4" />
                        {submitting ? 'Sending...' : 'Send message'}
                    </button>
                </form>

                <div className="space-y-6">
                    <section className="surface-panel rounded-xl p-6">
                        <h2 className="mb-3 font-headline text-xl text-ink">What to include</h2>
                        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
                            <li>The page or feature you were using</li>
                            <li>What you expected to happen</li>
                            <li>What happened instead</li>
                            <li>Your browser or device, and a screenshot if you have one</li>
                        </ul>
                    </section>

                    <section className="surface-panel rounded-xl p-6">
                        <div className="mb-3 flex items-center gap-3 text-ink">
                            <Mail aria-hidden="true" className="h-5 w-5 text-primary" />
                            <h2 className="font-headline text-lg">What this inbox covers</h2>
                        </div>
                        <p className="text-sm leading-7 text-muted">
                            Product problems, translation errors, and accessibility feedback. Messages are saved so they can be
                            followed up.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Support;
