import React, { useRef, useEffect, useMemo } from 'react';
import { MessageSquare, Copy, Download, Trash2 } from 'lucide-react';

const iconButtonClass =
    'rounded-md p-1.5 text-muted transition-colors hover:bg-surface-container hover:text-ink disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary';

const TranscriptPanel = ({ entries, onClear }) => {
    const scrollRef = useRef(null);
    const normalizedEntries = useMemo(() => (
        Array.isArray(entries)
            ? entries
                .filter(Boolean)
                .map((entry) => (
                    typeof entry === 'string'
                        ? { text: entry, confidence: 1 }
                        : { ...entry, text: entry?.text || entry?.raw || '' }
                ))
                .filter((entry) => entry.text)
            : []
    ), [entries]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [normalizedEntries]);

    const copyTranscript = () => {
        const text = normalizedEntries.map(e => e.text).join(' ');
        navigator.clipboard.writeText(text);
    };

    const downloadTranscript = () => {
        const text = normalizedEntries.map((entry) => entry.text).join(' ');
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `sign-bridge-transcript-${new Date().toISOString()}.txt`;
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <section className="surface-panel flex h-full min-h-[260px] grow flex-col overflow-hidden rounded-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-outline px-4 py-3">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <MessageSquare aria-hidden="true" className="h-4 w-4 text-primary" />
                    Session transcript
                </h3>
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={copyTranscript}
                        className={iconButtonClass}
                        title="Copy full text"
                        aria-label="Copy full text"
                        disabled={normalizedEntries.length === 0}
                    >
                        <Copy aria-hidden="true" className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={downloadTranscript}
                        className={iconButtonClass}
                        title="Download transcript"
                        aria-label="Download transcript"
                        disabled={normalizedEntries.length === 0}
                    >
                        <Download aria-hidden="true" className="h-4 w-4" />
                    </button>
                    {onClear && (
                        <button
                            type="button"
                            onClick={onClear}
                            className={iconButtonClass}
                            title="Clear transcript"
                            aria-label="Clear transcript"
                            disabled={normalizedEntries.length === 0}
                        >
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>

            <div
                ref={scrollRef}
                className="custom-scrollbar grow space-y-3 overflow-y-auto p-4"
            >
                {normalizedEntries.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-subtle">
                        No translations recorded yet
                    </div>
                ) : (
                    <ul className="space-y-2">
                        {normalizedEntries.map((entry, idx) => (
                            <li
                                key={idx}
                                className="animate-scale-in rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-ink"
                                title={`Conf: ${(entry.confidence * 100).toFixed(0)}%`}
                            >
                                {entry.text}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            {normalizedEntries.length > 0 && (
                <div className="shrink-0 border-t border-outline bg-surface-soft p-3">
                    <p className="font-medium leading-relaxed text-ink">
                        {normalizedEntries.map(e => e.text).join(' ')}
                    </p>
                </div>
            )}
        </section>
    );
};

export default TranscriptPanel;
