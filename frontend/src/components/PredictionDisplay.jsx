import React from 'react';
import { Activity } from 'lucide-react';

const PredictionDisplay = ({ data, useNlp }) => {
    const raw = data?.raw_prediction || "";
    const corrected = data?.corrected_prediction || "";
    const confidence = data?.confidence || 0;
    const isDetected = !!raw;

    return (
        <div className="surface-panel shrink-0 rounded-xl p-6">
            <h3 className="mb-4 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
                <div className="flex items-center gap-2">
                    Current sign
                    {isDetected && (
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                            data.mode === 'word'
                                ? 'border-primary/40 bg-primary/10 text-primary'
                                : 'border-outline bg-surface-soft text-muted'
                        }`}>
                            {data.mode === 'word' ? 'WLASL WORD' : 'ASL SPELL'}
                        </span>
                    )}
                </div>
                {isDetected && (
                    <span className="flex items-center gap-1 rounded-md border border-outline bg-surface-soft px-2 py-1 text-xs normal-case tracking-normal text-ink">
                        <Activity aria-hidden="true" className="h-3 w-3 text-primary" />
                        Conf: {(confidence * 100).toFixed(0)}%
                    </span>
                )}
            </h3>

            <div className="mb-4 flex min-h-[4rem] items-center">
                {isDetected ? (
                    <div className="w-full">
                        <div className="animate-fade-in mb-2 font-headline text-4xl tracking-tight text-ink">
                            {useNlp ? corrected : raw}
                        </div>
                        {useNlp && raw !== corrected && (
                            <div className="flex items-center gap-1 font-mono text-sm text-subtle">
                                <span className="text-muted">Raw:</span> {raw}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center gap-2 text-lg text-subtle">
                        <span aria-hidden="true" className="material-symbols-outlined animate-pulse">sign_language</span>
                        Waiting for gesture...
                    </div>
                )}
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
                <div
                    className="h-full bg-primary transition-all duration-300 ease-out"
                    style={{ width: `${confidence * 100}%` }}
                ></div>
            </div>
        </div>
    );
};

export default PredictionDisplay;
