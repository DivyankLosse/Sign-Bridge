import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, BookOpen, Clock, Play, Settings as SettingsIcon, Signal } from 'lucide-react';

import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useUserStats } from '../hooks/useUserStats';
import { useHistory } from '../hooks/useHistory';
import { useLearnProgress } from '../hooks/useLearnProgress';

const DashboardCard = ({ title, value, icon, description }) => (
    <div className="surface-panel rounded-xl p-5">
        <div className="mb-4 flex items-center justify-between">
            <div className="rounded-lg bg-primary/10 p-2.5 text-primary">{icon}</div>
            <span className="text-sm text-subtle">{description}</span>
        </div>
        <h3 className="mb-1 font-headline text-3xl text-ink">{value}</h3>
        <p className="font-medium text-muted">{title}</p>
    </div>
);

const quickLinks = [
    { to: '/settings', icon: SettingsIcon, label: 'Preferences' },
    { to: '/text-to-sign', icon: BookOpen, label: 'Text to sign' },
    { to: '/support', icon: Activity, label: 'Support' },
];

const Dashboard = () => {
    const { user } = useAuth();
    const { stats, loading: statsLoading, error: statsError } = useUserStats();
    const { history, loading: historyLoading, error: historyError } = useHistory();
    const { progress } = useLearnProgress();
    const [isSessionActive, setIsSessionActive] = useState(
        () => localStorage.getItem('translatorSessionActive') === 'true'
    );

    useEffect(() => {
        const syncSessionState = () => {
            setIsSessionActive(localStorage.getItem('translatorSessionActive') === 'true');
        };

        window.addEventListener('storage', syncSessionState);
        const interval = window.setInterval(syncSessionState, 1500);

        return () => {
            window.removeEventListener('storage', syncSessionState);
            window.clearInterval(interval);
        };
    }, []);

    const recentHistory = history.slice(0, 5);

    return (
        <div className="mx-auto max-w-7xl animate-fade-in p-4 pb-24 md:p-8 md:pb-8">
            <header className="mb-10 space-y-2">
                <h1 className="font-headline text-3xl tracking-tight text-ink md:text-4xl">
                    Welcome back, {user?.full_name || 'Signer'}
                </h1>
                <p className="text-base text-muted md:text-lg">
                    Your translation activity so far.
                </p>
            </header>

            <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                <DashboardCard
                    title="Total sessions"
                    value={statsLoading ? '...' : stats?.total_sessions || 0}
                    icon={<Signal aria-hidden="true" className="h-6 w-6" />}
                    description="Live translator"
                />
                <DashboardCard
                    title="Total translations"
                    value={statsLoading ? '...' : stats?.total_translations || 0}
                    icon={<Activity aria-hidden="true" className="h-6 w-6" />}
                    description="All modules"
                />
                <DashboardCard
                    title="Active minutes"
                    value={statsLoading ? '...' : stats?.active_time_minutes || 0}
                    icon={<Clock aria-hidden="true" className="h-6 w-6" />}
                    description="Estimated"
                />
                <DashboardCard
                    title="Translator session"
                    value={isSessionActive ? 'Live' : 'Idle'}
                    icon={<Play aria-hidden="true" className="h-6 w-6" />}
                    description={isSessionActive ? 'Camera session active' : `${progress.signsLearned.length} signs learned`}
                />
            </div>

            {(statsError || historyError) && (
                <div role="alert" className="mb-8 rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger">
                    {statsError || historyError}
                </div>
            )}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <section className="surface-panel rounded-xl p-6 lg:col-span-2">
                    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="flex items-center gap-2 font-headline text-xl text-ink">
                            <Clock aria-hidden="true" className="h-5 w-5 text-primary" />
                            Recent activity
                        </h2>
                        <Link to="/history" className="rounded text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary-strong focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary">
                            View full history
                        </Link>
                    </div>

                    <div className="space-y-3">
                        {historyLoading ? (
                            <p className="py-8 text-center text-muted">Loading history...</p>
                        ) : recentHistory.length > 0 ? (
                            recentHistory.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex flex-col gap-3 rounded-lg border border-outline bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex items-center gap-4">
                                        <span
                                            aria-hidden="true"
                                            className={`h-2.5 w-2.5 rounded-full ${(item.confidence || 0) > 0.8 ? 'bg-primary' : 'bg-subtle'}`}
                                        />
                                        <div>
                                            <h4 className="font-medium text-ink">
                                                {item.predicted_text || item.original_text || item.content}
                                            </h4>
                                            <p className="text-sm text-subtle">
                                                {new Date(item.timestamp || item.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="rounded-md bg-surface-container px-2 py-1 font-mono text-xs text-ink">
                                            {Math.round((item.confidence || 0) * 100)}% match
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-12 text-center">
                                <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-surface-container text-subtle">
                                    <BookOpen aria-hidden="true" className="h-7 w-7" />
                                </div>
                                <h3 className="mb-1 font-medium text-ink">No activity yet</h3>
                                <p className="text-sm text-muted">Start translating signs to see them here.</p>
                            </div>
                        )}
                    </div>
                </section>

                <div className="space-y-6">
                    <section className="surface-panel rounded-xl p-6">
                        <h3 className="mb-2 font-headline text-2xl text-ink">Live translator</h3>
                        <p className="mb-6 text-sm leading-6 text-muted">
                            Recognises ASL signs from your webcam. Results show the match and its confidence.
                        </p>
                        <Button to="/translator" className="w-full">
                            Start session
                            <Play aria-hidden="true" className="h-4 w-4 fill-current" />
                        </Button>
                    </section>

                    <section className="surface-panel rounded-xl p-6">
                        <h3 className="mb-4 font-headline text-lg text-ink">Quick links</h3>
                        <ul className="space-y-1">
                            {quickLinks.map((link) => (
                                <li key={link.to}>
                                    <Link
                                        to={link.to}
                                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-muted transition-colors hover:bg-surface-container hover:text-ink focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                                    >
                                        <link.icon aria-hidden="true" className="h-5 w-5" />
                                        <span>{link.label}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
