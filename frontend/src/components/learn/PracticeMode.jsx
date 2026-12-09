import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CameraTrainer } from './CameraTrainer';
import { Check, Info } from 'lucide-react';

const AUTO_ADVANCE_DELAY_MS = 900;

export const PracticeMode = ({ level, onComplete }) => {
    const signs = level.signs;
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isMatched, setIsMatched] = useState(false);
    const advanceTimeoutRef = useRef(null);
    const currentSign = signs[currentIndex];

    const clearAdvanceTimeout = useCallback(() => {
        if (advanceTimeoutRef.current) {
            clearTimeout(advanceTimeoutRef.current);
            advanceTimeoutRef.current = null;
        }
    }, []);

    const handleNext = useCallback(() => {
        clearAdvanceTimeout();

        if (currentIndex < signs.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setIsMatched(false);
        } else {
            onComplete();
        }
    }, [clearAdvanceTimeout, currentIndex, onComplete, signs.length]);

    const handleStablePrediction = (pred) => {
        if (pred === currentSign.sign) {
             setIsMatched(true);
             if (!advanceTimeoutRef.current) {
                advanceTimeoutRef.current = setTimeout(() => {
                    handleNext();
                }, AUTO_ADVANCE_DELAY_MS);
             }
        }
    };

    useEffect(() => () => clearAdvanceTimeout(), [clearAdvanceTimeout]);

    return (
        <div className="relative flex h-full grow flex-col">
             {/* Progress Bar */}
            <div className="absolute left-0 top-0 z-10 h-1.5 w-full overflow-hidden rounded-t-xl bg-surface-container-high">
                <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${((currentIndex) / signs.length) * 100}%` }}
                />
            </div>

            <div className="grid h-full grow grid-cols-1 gap-6 p-6 md:grid-cols-3">

                {/* Info Panel */}
                <div className="surface-panel col-span-1 flex flex-col justify-center rounded-xl p-6">
                    <div className="mb-4 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                        <span>Practice</span>
                        <span>{currentIndex + 1} / {signs.length}</span>
                    </div>

                    <h2 className="mb-6 font-headline text-5xl text-ink">
                        {currentSign.sign}
                    </h2>

                    <div className="mb-6 flex items-start gap-3 rounded-lg border border-outline bg-surface-soft p-4 text-ink">
                        <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                        <span className="text-sm leading-6">{currentSign.hint}</span>
                    </div>

                    <button
                        type="button"
                        onClick={handleNext}
                        className="mt-auto flex w-full items-center justify-center gap-2 rounded-lg border border-outline bg-surface py-3 font-semibold text-ink transition-colors hover:bg-surface-soft focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        {currentIndex === signs.length - 1 ? 'Finish practice' : 'Skip or next'}
                        {isMatched && <Check aria-label="Matched" className="h-4 w-4 text-primary" />}
                    </button>

                    <p className="mt-4 text-center text-xs leading-5 text-subtle">
                        Copy the sign until the AI recognises it. A correct sign moves you on automatically.
                    </p>
                </div>

                {/* Camera View */}
                <div className="col-span-1 relative h-[400px] overflow-hidden rounded-xl md:col-span-2 md:h-auto">
                     <CameraTrainer
                         isActive={true}
                         fps={5}
                         onStablePrediction={handleStablePrediction}
                         onRawPrediction={(data) => {
                            if (data.prediction !== currentSign.sign) {
                                setIsMatched(false);
                            }
                         }}
                     />

                     {/* Success Indicator Overlay */}
                     <div
                        role="status"
                        className={`pointer-events-none absolute right-4 top-4 z-30 flex items-center gap-2 rounded-lg border border-primary bg-primary px-4 py-2 font-semibold text-background shadow-lift transition-all duration-200 ${
                            isMatched ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
                        }`}
                     >
                         <Check aria-hidden="true" className="h-5 w-5" />
                         Match. Moving on.
                     </div>
                </div>
            </div>
        </div>
    );
};
