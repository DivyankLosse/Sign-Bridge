import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { LearnMode } from './LearnMode';
import { PracticeMode } from './PracticeMode';
import { TestMode } from './TestMode';
import { ChallengeMode } from './ChallengeMode';
import { FeedbackPanel } from './FeedbackPanel';
import { useLearnProgress } from '../../hooks/useLearnProgress';

export const SubLevelEngine = ({ level, subLevel, onBack, onComplete }) => {
    const { completeSubLevel } = useLearnProgress();
    const [isFinished, setIsFinished] = useState(false);
    const [completionData, setCompletionData] = useState(null);

    const handleSubLevelComplete = (score = 100, xpEarned = 10, streak = 0) => {
        completeSubLevel(subLevel.id, score, xpEarned);
        setCompletionData({ score, xpEarned, streak });
        setIsFinished(true);
    };

    const handleFeedbackClose = () => {
         onComplete();
    };

    if (isFinished && completionData) {
        return <FeedbackPanel
                  score={completionData.score}
                  xpGained={completionData.xpEarned}
                  streak={completionData.streak}
                  onClose={handleFeedbackClose}
               />;
    }

    return (
        <div className="mx-auto flex h-full min-h-[600px] w-full max-w-4xl flex-col">
            <header className="mb-6 flex shrink-0 items-center justify-between gap-4">
                <button
                    type="button"
                    onClick={onBack}
                    className="flex items-center gap-2 rounded-lg px-4 py-2 text-muted transition-colors hover:bg-surface-soft hover:text-ink focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                >
                    <ArrowLeft aria-hidden="true" className="h-5 w-5" />
                    Exit {subLevel.title}
                </button>
                <div className="text-right">
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">{level.title}</div>
                    <div className="font-medium text-ink">{subLevel.title}</div>
                </div>
            </header>

            <div className="relative flex h-full w-full grow flex-col">
                {subLevel.type === 'learn' && (
                    <LearnMode level={level} onComplete={() => handleSubLevelComplete(100, 5)} />
                )}
                {subLevel.type === 'practice' && (
                    <PracticeMode level={level} onComplete={() => handleSubLevelComplete(100, 10)} />
                )}
                {subLevel.type === 'test' && (
                    <TestMode level={level} subLevel={subLevel} onComplete={(score) => handleSubLevelComplete(score, Math.round(15 * (score/100)))} />
                )}
                {subLevel.type === 'challenge' && (
                    <ChallengeMode level={level} subLevel={subLevel} onComplete={(score, streak) => handleSubLevelComplete(score, 20 + streak * 5)} />
                )}
            </div>
        </div>
    );
};
