import React from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Lock, CheckCircle2, Play } from 'lucide-react';
import { LEARNING_LEVELS } from '../../data/learnData';
import { useLearnProgress } from '../../hooks/useLearnProgress';

const LevelCard = ({ level, isUnlocked, isSelected, onClick, progress }) => {

    // Calculate how many sub-levels are completed for this level
    const completedCount = level.subLevels.filter(sl => progress.completedSubLevels.includes(sl.id)).length;
    const isCompleted = completedCount === level.subLevels.length;

    if (isSelected) return null; // We render the expanded state differently in the parent

    return (
        <motion.button
            type="button"
            layoutId={`level-card-${level.id}`}
            whileHover={isUnlocked ? { y: -3 } : {}}
            whileTap={isUnlocked ? { scale: 0.98 } : {}}
            disabled={!isUnlocked}
            onClick={() => isUnlocked && onClick(level)}
            className={`surface-panel relative flex h-full w-full flex-col overflow-hidden rounded-xl p-6 text-left transition-colors duration-300 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary ${
                isUnlocked ? 'hover:border-primary/60' : 'cursor-not-allowed opacity-60'
            }`}
        >
            <div className="mb-4 flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-2xl">
                    {level.icon}
                </div>
                {isCompleted ? (
                    <CheckCircle2 aria-label="Completed" className="h-6 w-6 text-primary" />
                ) : (
                    <div className="text-sm font-semibold text-subtle">Level {level.id}</div>
                )}
            </div>

            <h3 className={`mb-2 font-headline text-xl ${isUnlocked ? 'text-ink' : 'text-muted'}`}>
                {level.title}
            </h3>

            <p className="mb-6 grow text-sm leading-6 text-muted">
                {level.description}
            </p>

            <div className="mt-auto">
                {!isUnlocked ? (
                    <div className="flex items-center gap-2 rounded-lg bg-surface-soft p-2 text-sm text-subtle">
                        <Lock aria-hidden="true" className="h-4 w-4" />
                        <span>Unlocks at {level.requiredXP} XP</span>
                    </div>
                ) : (
                    <div className="flex items-center justify-between text-sm">
                        <div className="text-muted">
                            {completedCount}/{level.subLevels.length} completed
                        </div>
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-background">
                            <Play aria-hidden="true" className="ml-0.5 h-4 w-4 fill-current" />
                        </div>
                    </div>
                )}
            </div>
        </motion.button>
    );
};

export const LevelMap = ({ onSelectLevel, selectedLevel }) => {
    const { progress, isLevelUnlocked } = useLearnProgress();

    if (selectedLevel) {
        return null; // Don't render the grid if a level is selected
    }

    return (
        <div className="animate-fade-in">
            <div className="surface-panel mb-8 flex flex-col items-start justify-between gap-4 rounded-xl p-6 md:flex-row md:items-center">
                <div>
                    <h2 className="mb-1 font-headline text-2xl text-ink">Your journey</h2>
                    <p className="text-muted">Learn the basics before moving on to longer phrases.</p>
                </div>
                <div className="text-left md:text-right">
                    <div className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-subtle">Total XP</div>
                    <div className="font-headline text-3xl text-primary">{progress.xp}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {LEARNING_LEVELS.map((level) => (
                    <LevelCard
                        key={level.id}
                        level={level}
                        isUnlocked={isLevelUnlocked(level.requiredXP)}
                        isSelected={selectedLevel?.id === level.id}
                        onClick={onSelectLevel}
                        progress={progress}
                    />
                ))}
            </div>
        </div>
    );
};
