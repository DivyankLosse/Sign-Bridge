import React, { useState } from 'react';
import Button from '../components/ui/Button';
import api from '../services/api';
import { API_BASE_URL } from '../utils/constants';

const TextToSign = () => {
    const [text, setText] = useState("");
    const [animations, setAnimations] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [statusMessage, setStatusMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const handleGenerate = async () => {
        if (!text.trim()) {
            setErrorMessage('Enter text before generating sign animations.');
            return;
        }

        setIsLoading(true);
        setErrorMessage('');
        setStatusMessage('');
        try {
            const response = await api.post('/translate/text', { text });
            const paths = response.data?.animations || [];
            const result = response.data?.result || '';

            if (paths.length === 0) {
                setAnimations([]);
                setCurrentIndex(0);
                setIsPlaying(false);
                setErrorMessage('No matching ASL animations were found for that text.');
                return;
            }

            // Map paths to full URLs if needed (backend serves /static)
            const fullUrls = paths.map(p => p.startsWith('http') ? p : `${API_BASE_URL}${p}`);

            setAnimations(fullUrls);
            setCurrentIndex(0);
            setIsPlaying(true);
            setStatusMessage(`Prepared ${paths.length} sign clip${paths.length === 1 ? '' : 's'} for: ${result || text.trim()}`);
            try {
                await api.post('/history', {
                    type: 'text-to-sign',
                    content: text.trim(),
                    confidence: 1.0,
                    source: 'text-to-sign',
                });
            } catch {
                setStatusMessage('Animations generated, but saving to history failed.');
            }
        } catch (error) {
            setErrorMessage(error.userMessage || 'Failed to fetch animations. Please check if the backend is running.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVideoEnd = () => {
        if (currentIndex < animations.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            setIsPlaying(false);
        }
    };

    return (
        <div className="mx-auto w-full max-w-6xl space-y-10 p-4 pb-24 md:p-8 md:pb-10 lg:p-10">
            <header className="space-y-2">
                <h1 className="font-headline text-3xl tracking-tight text-ink md:text-4xl">Text to sign</h1>
                <p className="max-w-2xl text-muted">
                    Type a word or a short phrase. Each word that has a clip plays in order.
                </p>
            </header>

            <section className="surface-panel rounded-xl p-5 md:p-8">
                <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <label htmlFor="text-to-sign-input" className="flex items-center gap-2 text-sm font-medium text-ink">
                        <span aria-hidden="true" className="material-symbols-outlined text-lg text-primary">edit_note</span>
                        Text to translate
                    </label>
                    {statusMessage && (
                        <p role="status" className="text-sm text-muted">{statusMessage}</p>
                    )}
                </div>
                <textarea
                    id="text-to-sign-input"
                    className="h-40 w-full resize-none rounded-lg border border-outline bg-surface p-4 text-base text-ink placeholder:text-subtle focus:border-primary focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary md:h-48 md:p-5 md:text-lg"
                    placeholder="Type a word such as Hello, or a phrase such as A B C"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
                {errorMessage && (
                    <div role="alert" className="mt-4 rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger">
                        {errorMessage}
                    </div>
                )}
                <div className="mt-6 flex justify-end">
                    <Button onClick={handleGenerate} disabled={isLoading} size="lg">
                        {isLoading ? "Processing..." : "Generate signs"}
                    </Button>
                </div>
            </section>

            <section className="space-y-6">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <h2 className="font-headline text-2xl text-ink">Sign clips</h2>
                    {animations.length > 0 && (
                        <span className="text-sm text-subtle">
                            Playing word {currentIndex + 1} of {animations.length}
                        </span>
                    )}
                </div>

                <div className="flex flex-col items-start gap-8 lg:flex-row">
                    <div className="relative flex aspect-video w-full flex-1 items-center justify-center overflow-hidden rounded-xl border border-outline bg-surface-container-lowest">
                        {animations.length > 0 ? (
                            <video
                                key={animations[currentIndex]}
                                src={animations[currentIndex]}
                                autoPlay
                                onEnded={handleVideoEnd}
                                className="h-full w-full object-contain"
                                controls={false}
                                aria-label={`Sign clip ${currentIndex + 1} of ${animations.length}`}
                            />
                        ) : (
                            <p className="p-6 text-center text-sm text-subtle">The sign clip appears here.</p>
                        )}

                        {isPlaying && (
                            <div className="absolute bottom-4 left-4 right-4 h-1 overflow-hidden rounded-full bg-outline">
                                <div
                                    className="h-full bg-primary transition-all duration-300"
                                    style={{ width: `${((currentIndex + 1) / animations.length) * 100}%` }}
                                ></div>
                            </div>
                        )}
                    </div>

                    <div className="surface-panel max-h-[450px] w-full space-y-4 overflow-y-auto rounded-xl p-5 md:p-6 lg:w-80">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">Queue</h3>
                        <ol className="space-y-2">
                            {animations.length > 0 ? animations.map((url, i) => {
                                const word = url.split('/').pop().split('.')[0];
                                const isCurrent = i === currentIndex;
                                const isDone = i < currentIndex;
                                return (
                                    <li
                                        key={i}
                                        aria-current={isCurrent ? 'step' : undefined}
                                        className={`flex items-center gap-3 rounded-lg border p-3 transition-colors ${
                                            isCurrent ? 'border-primary/40 bg-primary/10' : 'border-transparent'
                                        }`}
                                    >
                                        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                                            isDone ? 'bg-primary/15 text-primary' :
                                            isCurrent ? 'bg-primary text-background' : 'bg-surface-container text-subtle'
                                        }`}>
                                            {isDone ? "✓" : i + 1}
                                        </span>
                                        <span className={`text-sm font-medium ${isCurrent ? 'text-ink' : isDone ? 'text-muted' : 'text-subtle'}`}>
                                            {decodeURIComponent(word)}
                                        </span>
                                    </li>
                                );
                            }) : (
                                <li className="rounded-lg border border-outline bg-surface px-4 py-6 text-center text-sm text-subtle">
                                    Nothing queued yet. Generate a phrase to play its clips.
                                </li>
                            )}
                        </ol>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default TextToSign;
