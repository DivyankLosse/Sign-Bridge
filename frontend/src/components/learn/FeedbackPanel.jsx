import React, { useEffect } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Star, Trophy } from 'lucide-react';

export const FeedbackPanel = ({ score, xpGained, streak, onClose }) => {
    useEffect(() => {
        if (score >= 80) {
            const duration = 3000;
            const end = Date.now() + duration;

            const frame = () => {
                confetti({
                    particleCount: 5,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 },
                    colors: ['#a4551f', '#e3a36c', '#1c1b19']
                });
                confetti({
                    particleCount: 5,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 },
                    colors: ['#a4551f', '#e3a36c', '#1c1b19']
                });

                if (Date.now() < end) {
                    requestAnimationFrame(frame);
                }
            };
            frame();
        }
    }, [score]);

    const stars = score >= 90 ? 3 : score >= 50 ? 2 : 1;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
        >
            <div className="surface-panel relative w-full max-w-sm overflow-hidden rounded-xl p-8 text-center">
                <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                    <Trophy aria-hidden="true" className="h-10 w-10 text-primary" />
                    {streak > 0 && (
                        <div className="absolute -right-2 -top-2 rounded-full border-2 border-surface bg-primary px-2 py-1 text-xs font-bold text-background">
                            {streak}x
                        </div>
                    )}
                </div>

                <h2 className="mb-2 font-headline text-3xl text-ink">Level complete</h2>

                <div className="mb-6 flex justify-center gap-2">
                    {[1, 2, 3].map(i => (
                        <motion.div
                            key={i}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: i * 0.2, type: "spring" }}
                        >
                            <Star aria-hidden="true" className={`h-10 w-10 ${i <= stars ? 'fill-current text-primary' : 'text-outline'}`} />
                        </motion.div>
                    ))}
                </div>

                <div className="mb-8 grid grid-cols-2 gap-4">
                    <div className="rounded-lg border border-outline bg-surface-soft p-4">
                        <div className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-subtle">Score</div>
                        <div className="font-headline text-2xl text-ink">{score}</div>
                    </div>
                    <div className="rounded-lg border border-primary/30 bg-primary/10 p-4">
                        <div className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary">XP gained</div>
                        <div className="font-headline text-2xl text-primary">+{xpGained}</div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="w-full rounded-lg bg-primary py-3.5 font-semibold text-background shadow-lift transition-colors hover:bg-primary-strong focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                    Continue
                </button>
            </div>
        </motion.div>
    );
};
