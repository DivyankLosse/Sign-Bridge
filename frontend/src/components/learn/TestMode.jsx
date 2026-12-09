import React, { useState } from 'react';
import { CameraTrainer } from './CameraTrainer';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { useLearnTranscript } from '../../hooks/useLearnTranscript';

export const TestMode = ({ level, subLevel, onComplete }) => {
    const signs = level.signs;
    const [currentIndex, setCurrentIndex] = useState(0);
    const [, setFails] = useState(0);
    const [showHint, setShowHint] = useState(false);
    const [isSuccessState, setIsSuccessState] = useState(false);
    const currentSign = signs[currentIndex];

    const { logActivity } = useLearnTranscript();

    // In a real scenario, you'd calculate a score based on time or hints used
    const [scoreAccumulator, setScoreAccumulator] = useState(100);

    const handleStablePrediction = (pred, conf) => {
        if (pred === currentSign.sign) {
             setIsSuccessState(true);
             logActivity({
                 source: "learn",
                 mode: "test",
                 sign: currentSign.sign,
                 result: "correct",
                 confidence: conf,
                 level: level.id,
                 subLevel: subLevel.id
             });

             setTimeout(() => {
                 setIsSuccessState(false);
                 setFails(0);
                 setShowHint(false);

                 if (currentIndex < signs.length - 1) {
                     setCurrentIndex(prev => prev + 1);
                 } else {
                     onComplete(Math.max(10, scoreAccumulator));
                 }
             }, 1500);
        } else {
            // Incorrect prediction that was stable for >1s
            setFails(prev => {
                const newFails = prev + 1;
                if (newFails >= 2) {
                    setShowHint(true);
                    setScoreAccumulator(prevScore => prevScore - 5);
                }
                return newFails;
            });
            logActivity({
                 source: "learn",
                 mode: "test",
                 sign: pred, // What they signed
                 expected: currentSign.sign,
                 result: "incorrect",
                 confidence: conf,
                 level: level.id,
                 subLevel: subLevel.id
             });
        }
    };

    return (
        <div className="relative flex h-full grow flex-col p-6">
            <div className="mb-6 flex items-center justify-between">
                 <div className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                     Test: show me
                 </div>
                 <div className="rounded-full bg-surface-soft px-4 py-1.5 font-medium text-muted">
                     {currentIndex + 1} / {signs.length}
                 </div>
            </div>

            <div className="mb-8 text-center">
                <h2 className="font-headline text-6xl tracking-tight text-ink md:text-7xl">
                    {currentSign.sign}
                </h2>
            </div>

            <div className="relative mx-auto h-full w-full max-w-2xl grow overflow-hidden rounded-xl">
                <CameraTrainer
                    isActive={!isSuccessState}
                    fps={5}
                    expectedSign={currentSign.sign}
                    onStablePrediction={handleStablePrediction}
                    confidenceThreshold={0.7}
                />

                <AnimatePresence>
                    {isSuccessState && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 z-40 flex items-center justify-center bg-primary"
                        >
                            <div className="text-center text-background">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", bounce: 0.5 }}
                                    className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-background text-4xl text-primary"
                                >
                                    ✓
                                </motion.div>
                                <h3 className="font-headline text-3xl">Correct</h3>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <AnimatePresence>
                {showHint && !isSuccessState && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mx-auto mt-6 flex w-full max-w-2xl items-start gap-3 rounded-lg border border-outline bg-surface-soft p-4 text-ink"
                    >
                        <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                        <div>
                            <div className="mb-1 font-semibold text-primary">Hint</div>
                            <div className="text-sm leading-6">{currentSign.hint}</div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
