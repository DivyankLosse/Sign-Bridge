import React from 'react';

const RecognitionOverlay = ({ active }) => {
    return (
        <div className="pointer-events-none absolute inset-0 h-full w-full">
            {/* Frame drawn around the hand when a landmark set is detected */}
            <div className={`absolute inset-4 rounded-lg border-2 border-primary/50 transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-0'}`}>
                <div className="absolute -left-1 -top-1 h-4 w-4 border-l-4 border-t-4 border-primary"></div>
                <div className="absolute -right-1 -top-1 h-4 w-4 border-r-4 border-t-4 border-primary"></div>
                <div className="absolute -bottom-1 -left-1 h-4 w-4 border-b-4 border-l-4 border-primary"></div>
                <div className="absolute -bottom-1 -right-1 h-4 w-4 border-b-4 border-r-4 border-primary"></div>
            </div>

            {active && (
                <div className="animate-scan absolute left-0 right-0 top-0 h-1 bg-primary/70"></div>
            )}
        </div>
    );
};

export default RecognitionOverlay;
