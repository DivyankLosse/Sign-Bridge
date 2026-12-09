import React, { useState, useEffect, useRef } from 'react';
import { CameraTrainer } from './CameraTrainer';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Timer } from 'lucide-react';
import { useLearnTranscript } from '../../hooks/useLearnTranscript';

export const ChallengeMode = ({ level, subLevel, onComplete }) => {
    // Generate a random order of 10 signs (can have duplicates if level has few signs)
    const [challengeQueue, setChallengeQueue] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [timeRemaining, setTimeRemaining] = useState(60); // 60 seconds
    const [streak, setStreak] = useState(0);
    const [score, setScore] = useState(0);
    const [isSuccessState, setIsSuccessState] = useState(false);

    const { logActivity } = useLearnTranscript();
    const timerRef = useRef(null);

    useEffect(() => {
        // Initialize queue
        const q = [];
        for(let i=0; i<10; i++) {
            const randomSign = level.signs[Math.floor(Math.random() * level.signs.length)];
            q.push(randomSign);
        }
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setChallengeQueue(q);

        timerRef.current = setInterval(() => {
            setTimeRemaining(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerRef.current);
    }, [level]);

    useEffect(() => {
        if (timeRemaining === 0) {
            onComplete(Math.min(100, score), streak);
        }
    }, [timeRemaining, score, streak, onComplete]);


    if (challengeQueue.length === 0) return null;
    const currentSign = challengeQueue[currentIndex];

    const handleStablePrediction = (pred, conf) => {
        if (pred === currentSign.sign && !isSuccessState && timeRemaining > 0) {
            setIsSuccessState(true);
            const newStreak = streak + 1;
            setStreak(newStreak);

            // Base points + streak multiplier
            let points = 10;
            if (newStreak >= 3) points = 20;
            if (newStreak >= 5) points = 30;
            if (newStreak >= 10) points = 50;

            setScore(prev => prev + points);

            logActivity({
                 source: "learn",
                 mode: "challenge",
                 sign: currentSign.sign,
                 result: "correct",
                 confidence: conf,
                 level: level.id,
                 subLevel: subLevel.id
             });

            setTimeout(() => {
                 setIsSuccessState(false);
                 if (currentIndex < challengeQueue.length - 1) {
                     setCurrentIndex(prev => prev + 1);
                 } else {
                     clearInterval(timerRef.current);
                     onComplete(Math.min(100, score + 20), newStreak); // Bonus for finishing all
                 }
            }, 800);
        } else if (pred !== currentSign.sign) {
             setStreak(0); // Break streak on wrong stable prediction
        }
    };

    return (
        <div className="relative flex h-full grow flex-col p-6">
            <div className="mb-6 flex items-center justify-between">
                 <div className="flex items-center gap-4">
                     <div className="flex items-center gap-2 rounded-full border border-danger/40 bg-danger-soft px-4 py-1.5 text-sm font-semibold uppercase tracking-[0.14em] text-danger">
                         <Timer aria-hidden="true" className="h-4 w-4" />
                         {timeRemaining}s
                     </div>
                     <div className="font-headline text-xl text-ink">Score: {score}</div>
                 </div>

                 <AnimatePresence>
                     {streak >= 3 && (
                         <motion.div
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.5, opacity: 0 }}
                            className="flex items-center gap-1 rounded-lg bg-primary/15 px-3 py-1 font-semibold text-primary"
                        >
                             <Zap aria-hidden="true" className="h-5 w-5 fill-current" />
                             {streak}x streak
                         </motion.div>
                     )}
                 </AnimatePresence>
            </div>

            <div className="mb-8 text-center">
                <div className="mb-2 text-sm text-subtle">Next: {challengeQueue[currentIndex+1]?.sign || 'finish'}</div>
                <h2 className="font-headline text-7xl tracking-tight text-ink md:text-8xl">
                    {currentSign.sign}
                </h2>
            </div>

            <div className="relative mx-auto h-full w-full max-w-2xl grow overflow-hidden rounded-xl border border-danger/40">
                <CameraTrainer
                    isActive={!isSuccessState && timeRemaining > 0}
                    fps={5}
                    expectedSign={currentSign.sign}
                    onStablePrediction={handleStablePrediction}
                    confidenceThreshold={0.7}
                />

                <AnimatePresence>
                    {isSuccessState && (
                        <motion.div
                            initial={{ opacity: 0, x: -100 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 100 }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-primary text-background"
                        >
                            <Zap aria-hidden="true" className="mb-4 h-20 w-20 fill-current" />
                            <h3 className="font-headline text-4xl italic">Fast</h3>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
