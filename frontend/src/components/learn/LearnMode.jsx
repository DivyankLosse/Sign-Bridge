import React, { useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, CheckCircle2 } from 'lucide-react';
import { useLearnProgress } from '../../hooks/useLearnProgress';

export const LearnMode = ({ level, onComplete }) => {
    const { addSignLearned } = useLearnProgress();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [completed, setCompleted] = useState(false);

    const signs = level.signs;
    const currentSign = signs[currentIndex];

    // Placeholder until we have actual image/gif assets
    const renderSignVisual = (signChar) => {
        return (
            <div className="relative mb-8 flex h-48 w-48 flex-col items-center justify-center rounded-full border border-outline bg-surface-soft sm:h-64 sm:w-64">
                 <span aria-hidden="true" className="text-7xl opacity-80">🖐️</span>
                 <div className="absolute -bottom-4 rounded-lg bg-primary px-6 py-2 font-headline text-xl text-background shadow-lift">
                    &ldquo;{signChar}&rdquo;
                 </div>
            </div>
        );
    };

    const handleNext = () => {
        addSignLearned(currentSign.sign);
        if (currentIndex < signs.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            setCompleted(true);
            onComplete();
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
        }
    };

    if (completed) {
         return (
             <div className="surface-panel animate-fade-in flex grow flex-col items-center justify-center rounded-xl p-8 text-center">
                 <CheckCircle2 aria-hidden="true" className="mb-6 h-16 w-16 text-primary" />
                 <h2 className="mb-2 font-headline text-3xl text-ink">Well done</h2>
                 <p className="mb-8 text-muted">You have reviewed all the signs in this sub-level.</p>
             </div>
         );
    }

    return (
        <div className="surface-panel relative flex grow flex-col items-center justify-center overflow-hidden rounded-xl p-4 sm:p-8">
            {/* Progress Bar */}
            <div className="absolute left-0 top-0 h-1.5 w-full bg-surface-container-high">
                <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${((currentIndex + 1) / signs.length) * 100}%` }}
                />
            </div>

            <div className="absolute right-6 top-4 rounded-md bg-surface-soft px-3 py-1 text-sm font-semibold text-muted">
                {currentIndex + 1} / {signs.length}
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="flex w-full max-w-lg flex-col items-center text-center"
                >
                    {renderSignVisual(currentSign.sign)}

                    <h2 className="mb-4 font-headline text-4xl text-ink">
                        Sign: {currentSign.sign}
                    </h2>

                    <div className="w-full rounded-xl border border-outline bg-surface-soft p-6 text-lg leading-7 text-ink">
                        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-subtle">How to sign it</span>
                        {currentSign.hint}
                    </div>
                </motion.div>
            </AnimatePresence>

            <div className="mt-12 flex w-full max-w-sm items-center justify-between gap-4">
                <button
                    type="button"
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                    aria-label="Previous sign"
                    className="flex h-12 w-12 items-center justify-center rounded-lg border border-outline text-ink transition-colors hover:bg-surface-soft disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                >
                    <ChevronLeft aria-hidden="true" className="h-6 w-6" />
                </button>
                <button
                    type="button"
                    onClick={handleNext}
                    className="flex grow items-center justify-center gap-2 rounded-lg bg-primary py-3.5 text-lg font-semibold text-background shadow-lift transition-colors hover:bg-primary-strong focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                    {currentIndex === signs.length - 1 ? 'Finish' : 'Next sign'}
                    {currentIndex !== signs.length - 1 && <ChevronRight aria-hidden="true" className="h-5 w-5" />}
                </button>
            </div>
        </div>
    );
};
