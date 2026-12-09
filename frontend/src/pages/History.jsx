import React, { useEffect, useState } from 'react';
import { useHistory } from '../hooks/useHistory';
import { Clock, Search, Trash2, Calendar, Languages, Hand } from 'lucide-react';

const TAB_CONFIG = [
    { id: 'sign-to-text', label: 'Sign to text' },
    { id: 'text-to-sign', label: 'Text to sign' },
];

const History = () => {
    const { history, loading, error, deleteItem, fetchHistory } = useHistory();
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('sign-to-text');

    useEffect(() => {
        fetchHistory({ type: activeTab });
    }, [activeTab, fetchHistory]);

    const filteredHistory = history
        .filter((item) =>
            (item.predicted_text || item.original_text || item.content || '')
                .toLowerCase()
                .includes(searchTerm.toLowerCase())
        );

    return (
        <div className="mx-auto max-w-4xl animate-fade-in p-4 pb-24 md:p-8 md:pb-8">
            <header className="mb-10 space-y-2">
                <h1 className="flex items-center gap-3 font-headline text-3xl tracking-tight text-ink md:text-4xl">
                    <Clock aria-hidden="true" className="h-7 w-7 text-primary" />
                    Translation history
                </h1>
                <p className="text-muted">Your saved translations. You can delete any entry.</p>
            </header>

            <div className="mb-8 space-y-5">
                <div role="tablist" aria-label="Translation type" className="flex flex-wrap gap-2">
                    {TAB_CONFIG.map(({ id, label }) => (
                        <button
                            key={id}
                            role="tab"
                            type="button"
                            aria-selected={activeTab === id}
                            onClick={() => setActiveTab(id)}
                            className={`min-h-10 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary ${
                                activeTab === id
                                    ? 'border-primary bg-primary/10 text-ink'
                                    : 'border-outline bg-surface text-muted hover:text-ink'
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                <div className="relative">
                    <Search aria-hidden="true" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-subtle" />
                    <label htmlFor="history-search" className="sr-only">Search translations</label>
                    <input
                        id="history-search"
                        type="text"
                        placeholder="Search translations"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full rounded-lg border border-outline bg-surface py-3 pl-12 pr-4 text-ink placeholder:text-subtle focus:border-primary focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                    />
                </div>
            </div>

            <div className="surface-panel overflow-hidden rounded-xl">
                {loading ? (
                    <div className="p-12 text-center text-muted">
                        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                        Loading history...
                    </div>
                ) : error ? (
                    <div role="alert" className="p-12 text-center">
                        <h3 className="mb-2 text-xl font-medium text-ink">History unavailable</h3>
                        <p className="text-sm text-danger">{error}</p>
                    </div>
                ) : filteredHistory.length > 0 ? (
                    <ul className="divide-y divide-outline">
                        {filteredHistory.map((item) => (
                            <li key={item.id} className="group flex flex-col gap-4 p-5 transition-colors hover:bg-surface-soft md:flex-row md:items-center md:justify-between md:p-6">
                                <div className="min-w-0">
                                    <h3 className="mb-1 text-xl font-medium text-ink">
                                        {item.predicted_text || item.original_text || item.content}
                                    </h3>
                                    <div className="flex flex-wrap items-center gap-3 text-sm text-subtle">
                                        <span className="flex items-center gap-1">
                                            <Calendar aria-hidden="true" className="h-4 w-4" />
                                            {new Date(item.timestamp || item.created_at).toLocaleString()}
                                        </span>
                                        {item.type === 'text-to-sign' && (
                                            <span className="flex items-center gap-1 rounded-md bg-surface-container px-2 py-0.5 text-xs font-semibold text-muted">
                                                <Languages aria-hidden="true" className="h-3 w-3" />
                                                Text to sign
                                            </span>
                                        )}
                                        {item.type === 'sign-to-text' && (
                                            <span className="flex items-center gap-1 rounded-md bg-surface-container px-2 py-0.5 text-xs font-semibold text-muted">
                                                <Hand aria-hidden="true" className="h-3 w-3" />
                                                Sign to text
                                            </span>
                                        )}
                                        <span className="rounded-md bg-surface-container px-2 py-0.5 font-mono text-xs text-ink">
                                            {Math.round((item.confidence || 0) * 100)}% match
                                        </span>
                                    </div>
                                </div>
                                {item.id && (
                                    <button
                                        type="button"
                                        onClick={() => deleteItem(item.id)}
                                        aria-label="Delete this record"
                                        title="Delete record"
                                        className="self-end rounded-lg p-2 text-subtle transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary md:self-auto md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                                    >
                                        <Trash2 aria-hidden="true" className="h-5 w-5" />
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="p-16 text-center">
                        <Clock aria-hidden="true" className="mx-auto mb-4 h-12 w-12 text-subtle" />
                        <h3 className="mb-2 text-xl font-medium text-ink">No translations found</h3>
                        <p className="text-muted">Try a different search or tab, or start a new translation.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default History;
