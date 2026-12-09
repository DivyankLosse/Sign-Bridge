import React, { useState } from 'react';
import { LevelMap } from '../components/learn/LevelMap';
import { SubLevelSelector } from '../components/learn/SubLevelSelector';
import { SubLevelEngine } from '../components/learn/SubLevelEngine';
import { Flame } from 'lucide-react';
import { useLearnProgress } from '../hooks/useLearnProgress';

const ProgressTracker = () => {
    const { progress } = useLearnProgress();
    const nextRank = Math.floor(progress.xp / 500) * 500 + 500;
    const progressPercent = Math.min(100, Math.round((progress.xp % 500) / 500 * 100));

    return (
        <div className="surface-panel mb-8 flex w-full flex-col gap-4 rounded-xl p-5 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex items-center gap-3 sm:border-r sm:border-outline sm:pr-6">
                <div className={`flex items-center justify-center rounded-lg p-2 ${progress.dailyStreak.count > 0 ? 'bg-primary/15 text-primary' : 'bg-surface-container text-subtle'}`}>
                    <Flame aria-hidden="true" className="h-6 w-6" />
                </div>
                <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">Daily streak</div>
                    <div className="font-semibold text-ink">{progress.dailyStreak.count || 0} {progress.dailyStreak.count === 1 ? 'day' : 'days'}</div>
                </div>
            </div>

            <div className="grow">
                <div className="mb-2 flex items-end justify-between">
                    <span className="text-sm font-medium text-ink">Rank progress</span>
                    <span className="text-xs text-subtle">{progress.xp} / {nextRank} XP</span>
                </div>
                <div
                    role="progressbar"
                    aria-label="Rank progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPercent}
                    className="h-2 overflow-hidden rounded-full bg-surface-container-high"
                >
                    <div
                        className="h-full bg-primary transition-all duration-1000 ease-out"
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>
            </div>

            <div className="sm:border-l sm:border-outline sm:pl-6">
                <div className="text-right text-xs font-semibold uppercase tracking-[0.14em] text-subtle">Signs learned</div>
                <div className="text-right font-headline text-2xl text-ink">{progress.signsLearned.length}</div>
            </div>
        </div>
    );
};

const LearnPage = () => {
    const [selectedLevel, setSelectedLevel] = useState(null);
    const [activeSubLevel, setActiveSubLevel] = useState(null); // Will hold { level, subLevel }

    const handleLevelSelect = (level) => {
        setSelectedLevel(level);
    };

    const handleBackToMap = () => {
        setSelectedLevel(null);
        setActiveSubLevel(null);
    };

    const handleStartSubLevel = (level, subLevel) => {
        setActiveSubLevel({ level, subLevel });
    };

    const handleCompleteSubLevel = () => {
        // Triggered when a sub-level finishes
        setActiveSubLevel(null);
        // Keep selectedLevel so user returns to the sub-level selection screen
    };

    return (
        <div className="mx-auto h-full min-h-screen max-w-6xl p-4 pb-24 md:p-8 md:pb-8">
            <header className="mb-6 space-y-2">
                <h1 className="font-headline text-3xl tracking-tight text-ink md:text-4xl">Learn ASL</h1>
                <p className="text-lg text-muted">Practice signs one level at a time.</p>
            </header>

            {!activeSubLevel && <ProgressTracker />}

            {/* View Dispatcher */}
            {activeSubLevel ? (
                <SubLevelEngine
                    level={activeSubLevel.level}
                    subLevel={activeSubLevel.subLevel}
                    onBack={() => setActiveSubLevel(null)}
                    onComplete={handleCompleteSubLevel}
                />
            ) : selectedLevel ? (
                <SubLevelSelector
                    level={selectedLevel}
                    onBack={handleBackToMap}
                    onStartSubLevel={handleStartSubLevel}
                />
            ) : (
                <LevelMap
                    onSelectLevel={handleLevelSelect}
                    selectedLevel={selectedLevel}
                />
            )}
        </div>
    );
};

export default LearnPage;
