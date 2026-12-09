import React from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen, Camera, Crosshair, Zap, Lock, CheckCircle2 } from 'lucide-react';
import { useLearnProgress } from '../../hooks/useLearnProgress';

const ICONS = {
    "learn": <BookOpen aria-hidden="true" className="h-5 w-5" />,
    "practice": <Camera aria-hidden="true" className="h-5 w-5" />,
    "test": <Crosshair aria-hidden="true" className="h-5 w-5" />,
    "challenge": <Zap aria-hidden="true" className="h-5 w-5" />
};

export const SubLevelSelector = ({ level, onBack, onStartSubLevel }) => {
    const { progress, isSubLevelUnlocked } = useLearnProgress();

    if (!level) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mx-auto w-full max-w-4xl"
        >
            <button
                type="button"
                onClick={onBack}
                className="mb-6 flex items-center gap-2 rounded-lg px-4 py-2 text-muted transition-colors hover:bg-surface-soft hover:text-ink focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
            >
                <ArrowLeft aria-hidden="true" className="h-5 w-5" />
                Back to map
            </button>

            <div className="surface-panel mb-8 rounded-xl p-6 md:p-8">
                <div className="mb-2 flex items-center gap-4">
                    <span aria-hidden="true" className="text-3xl">{level.icon}</span>
                    <h1 className="font-headline text-3xl tracking-tight text-ink">Level {level.id}: {level.title}</h1>
                </div>
                <p className="mb-8 text-lg leading-7 text-muted md:ml-14">{level.description}</p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {level.subLevels.map((subLevel, index) => {
                        const isUnlocked = isSubLevelUnlocked(subLevel.id);
                        const isCompleted = progress.completedSubLevels.includes(subLevel.id);
                        const isAI = subLevel.type === "test" || subLevel.type === "challenge";

                        return (
                            <motion.button
                                type="button"
                                key={subLevel.id}
                                whileHover={isUnlocked ? { y: -2 } : {}}
                                whileTap={isUnlocked ? { scale: 0.98 } : {}}
                                disabled={!isUnlocked}
                                onClick={() => isUnlocked && onStartSubLevel(level, subLevel)}
                                className={`flex flex-col items-start rounded-xl border p-5 text-left transition-colors duration-300 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary ${
                                    isUnlocked
                                        ? 'border-outline bg-surface hover:border-primary/60'
                                        : 'cursor-not-allowed border-outline bg-surface-soft opacity-60'
                                }`}
                            >
                                <div className="mb-4 flex w-full items-start justify-between">
                                    <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                                        {ICONS[subLevel.type]}
                                    </div>
                                    {isCompleted ? (
                                        <CheckCircle2 aria-label="Completed" className="h-6 w-6 text-primary" />
                                    ) : !isUnlocked ? (
                                        <Lock aria-label="Locked" className="h-5 w-5 text-subtle" />
                                    ) : null}
                                </div>

                                <h3 className={`mb-1 font-headline text-xl ${isUnlocked ? 'text-ink' : 'text-muted'}`}>
                                    {index + 1}. {subLevel.title}
                                </h3>

                                {isAI && isUnlocked && (
                                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-outline bg-surface-soft px-2.5 py-1 text-xs font-medium text-muted">
                                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary"></span>
                                        AI required
                                    </span>
                                )}
                            </motion.button>
                        );
                    })}
                </div>
            </div>
        </motion.div>
    );
};
