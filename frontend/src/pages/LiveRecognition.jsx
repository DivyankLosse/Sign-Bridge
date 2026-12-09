import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useCamera } from '../hooks/useCamera';
import RecognitionOverlay from '../components/RecognitionOverlay';
import PredictionDisplay from '../components/PredictionDisplay';
import TranscriptPanel from '../components/TranscriptPanel';
import { Play, RotateCcw, Square } from 'lucide-react';
import api from '../services/api';

const REQUESTS_PER_SECOND = 8;
const REQUEST_INTERVAL_MS = 1000 / REQUESTS_PER_SECOND;
const STABLE_FRAME_THRESHOLD = 2;
const CLEAR_PREDICTION_AFTER_MISSES = 4;
const MAX_TRANSCRIPT_ENTRIES = 50;

const LiveRecognition = () => {
    const [isActive, setIsActive] = useState(false);
    const [transcript, setTranscript] = useState([]);
    const [systemError, setSystemError] = useState(null);
    const [predictionData, setPredictionData] = useState(null);
    const [isConnected, setIsConnected] = useState(true);
    const [detectorStatus, setDetectorStatus] = useState('idle');
    const [pipelineSource, setPipelineSource] = useState('server');
    const [historySaveError, setHistorySaveError] = useState('');
    const lastPredRef = useRef(null);
    const isProcessingRef = useRef(false);
    const lastRequestAtRef = useRef(0);
    const stablePredictionRef = useRef({ value: null, count: 0 });
    const missCountRef = useRef(0);
    const handLandmarkerRef = useRef(null);
    const handLandmarkerReadyRef = useRef(false);
    const latestTranscriptEntry = transcript[transcript.length - 1] || null;
    const activeDisplayText =
        predictionData?.corrected_prediction ||
        predictionData?.raw_prediction ||
        (detectorStatus === 'no_hand' ? 'Hand not detected' : '') ||
        latestTranscriptEntry?.text ||
        '';

    const saveHistoryEntry = useCallback(async (content) => {
        try {
            await api.post('/history', {
                type: 'sign-to-text',
                content,
                confidence: 1.0,
                source: 'translator',
            });
            setHistorySaveError('');
        } catch {
            setHistorySaveError('Live transcript is working, but this entry could not be saved to history.');
        }
    }, []);

    useEffect(() => {
        let cancelled = false;

        const loadBrowserHandDetector = async () => {
            try {
                const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision');
                const vision = await FilesetResolver.forVisionTasks(
                    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.17/wasm'
                );
                const detector = await HandLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
                    },
                    numHands: 1,
                    runningMode: 'VIDEO',
                    minHandDetectionConfidence: 0.3,
                    minTrackingConfidence: 0.3,
                    minHandPresenceConfidence: 0.3,
                });

                if (!cancelled) {
                    handLandmarkerRef.current = detector;
                    handLandmarkerReadyRef.current = true;
                    setPipelineSource('browser');
                }
            } catch {
                handLandmarkerRef.current = null;
                handLandmarkerReadyRef.current = false;
                setPipelineSource('server');
            }
        };

        loadBrowserHandDetector();

        return () => {
            cancelled = true;
            handLandmarkerRef.current?.close?.();
            handLandmarkerRef.current = null;
            handLandmarkerReadyRef.current = false;
        };
    }, []);

    const extractBrowserLandmarks = useCallback((videoElement, timestamp) => {
        if (!handLandmarkerReadyRef.current || !handLandmarkerRef.current || !videoElement) {
            return undefined;
        }

        try {
            const results = handLandmarkerRef.current.detectForVideo(videoElement, timestamp);
            const hand = results?.landmarks?.[0];
            if (!hand) {
                return null;
            }

            return hand.flatMap((landmark) => [landmark.x, landmark.y, landmark.z]);
        } catch {
            return undefined;
        }
    }, []);

    const handleFrame = useCallback(async (framePayload, meta) => {
        if (!isActive || isProcessingRef.current) return;

        const now = performance.now();
        if (now - lastRequestAtRef.current < REQUEST_INTERVAL_MS) {
            return;
        }

        isProcessingRef.current = true;
        lastRequestAtRef.current = now;

        try {
            const browserLandmarks = extractBrowserLandmarks(meta?.video, meta?.timestamp ?? now);
            if (browserLandmarks === null) {
                missCountRef.current += 1;
                setDetectorStatus('no_hand');
                setPredictionData(prev => prev ? { ...prev, landmarks_detected: false } : null);
                if (missCountRef.current >= CLEAR_PREDICTION_AFTER_MISSES) {
                    setPredictionData(null);
                    stablePredictionRef.current = { value: null, count: 0 };
                }
                setIsConnected(true);
                setSystemError(null);
                return;
            }

            const fallbackFrameData = framePayload?.getFrameData?.();
            const response = await api.post('/asl/predict', {
                features: Array.isArray(browserLandmarks) && browserLandmarks.length === 63 ? browserLandmarks : fallbackFrameData
            });

            const data = response.data;
            if (data.error) {
                if (data.error.includes("Server hand detector unavailable")) {
                    setSystemError("Browser hand detector unavailable and server fallback is disabled.");
                    setDetectorStatus('error');
                    setIsConnected(true);
                    return;
                }
                if (!data.error.includes("No hands detected")) {
                     setSystemError(data.error);
                     setDetectorStatus('error');
                     setIsConnected(true);
                     return;
                }
                if (data.error.includes("No hands detected")) {
                    missCountRef.current += 1;
                    setDetectorStatus('no_hand');
                    setPredictionData(prev => prev ? { ...prev, landmarks_detected: false } : null);
                    if (missCountRef.current >= CLEAR_PREDICTION_AFTER_MISSES) {
                        setPredictionData(null);
                        stablePredictionRef.current = { value: null, count: 0 };
                    }
                } else {
                    setDetectorStatus('idle');
                    setPredictionData(null);
                    stablePredictionRef.current = { value: null, count: 0 };
                }
                setIsConnected(true);
                setSystemError(null);
            } else if (data.prediction) {
                const currentPred = String(data.prediction).trim();
                if (!currentPred) {
                    return;
                }

                missCountRef.current = 0;
                setDetectorStatus('detected');
                setPipelineSource(data.source || (Array.isArray(browserLandmarks) ? 'browser' : 'server'));
                setPredictionData({
                    corrected_prediction: currentPred,
                    raw_prediction: currentPred,
                    confidence: data.confidence ?? 1.0,
                    landmarks_detected: data.landmarks_detected !== false,
                    source: data.source || 'unknown',
                });

                if (stablePredictionRef.current.value === currentPred) {
                    stablePredictionRef.current.count += 1;
                } else {
                    stablePredictionRef.current = { value: currentPred, count: 1 };
                }

                if (
                    stablePredictionRef.current.count >= STABLE_FRAME_THRESHOLD &&
                    currentPred !== lastPredRef.current
                ) {
                    setTranscript(prev => {
                        const nextEntries = [
                            ...prev,
                            {
                                text: currentPred,
                                raw: currentPred,
                                confidence: 1.0,
                                timestamp: new Date().toISOString()
                            }
                        ];
                        const trimmedEntries = nextEntries.slice(-MAX_TRANSCRIPT_ENTRIES);
                        return trimmedEntries;
                    });
                    lastPredRef.current = currentPred;
                    saveHistoryEntry(currentPred);
                }
                setIsConnected(true);
                setSystemError(null);
            }
        } catch (error) {
            setIsConnected(false);
            setSystemError(error.userMessage || "Failed to connect to backend server");
            setDetectorStatus('error');
        } finally {
            isProcessingRef.current = false;
        }
    }, [extractBrowserLandmarks, isActive, saveHistoryEntry]);

    // Camera Hook
    const { videoRef, canvasRef, startCamera, stopCamera, error: cameraError } = useCamera(handleFrame, {
        targetFps: 8,
        jpegQuality: 0.92,
        lazyFrameData: true
    });

    useEffect(() => {
        localStorage.setItem('translatorSessionActive', isActive ? 'true' : 'false');
        return () => {
            if (!isActive) {
                localStorage.removeItem('translatorSessionActive');
            }
        };
    }, [isActive]);

    const toggleSession = () => {
        if (isActive) {
            stopCamera();
            setIsActive(false);
            setSystemError(null);
            setPredictionData(null);
            setDetectorStatus('idle');
            lastRequestAtRef.current = 0;
            stablePredictionRef.current = { value: null, count: 0 };
            missCountRef.current = 0;
            lastPredRef.current = null;
            localStorage.removeItem('translatorSessionActive');
        } else {
            startCamera();
            setIsActive(true);
            setDetectorStatus('searching');
        }
    };

    const resetSession = () => {
        setTranscript([]);
        setPredictionData(null);
        setSystemError(null);
        setHistorySaveError('');
        setDetectorStatus(isActive ? 'searching' : 'idle');
        stablePredictionRef.current = { value: null, count: 0 };
        missCountRef.current = 0;
        lastPredRef.current = null;
    };

    useEffect(() => {
        return () => {
            if (isActive) stopCamera();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (systemError && !isActive) return (
        <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
            <h2 className="mb-4 font-headline text-2xl text-ink">Error loading translator</h2>
            <p className="mb-6 text-muted">{systemError}</p>
            <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-background shadow-lift transition hover:bg-primary-strong"
            >
                Retry
            </button>
        </div>
    );

    return (
        <div className="mx-auto flex h-full max-w-7xl flex-col p-4 pb-24 md:p-8 md:pb-8">
            <header className="mb-6 flex shrink-0 items-center justify-between gap-4">
                <div className="space-y-2">
                    <h1 className="flex items-center gap-3 font-headline text-3xl tracking-tight text-ink md:text-4xl">
                        Sign Bridge Translator
                        {isActive && (
                            <span className="relative flex h-3 w-3">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-danger opacity-75"></span>
                                <span className="relative inline-flex h-3 w-3 rounded-full bg-danger"></span>
                            </span>
                        )}
                    </h1>
                    <p className="text-muted">Reads ASL hand signs from your webcam.</p>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={toggleSession}
                        className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                            isActive ? 'border border-danger/40 bg-danger-soft text-danger' : 'bg-primary text-background shadow-lift hover:bg-primary-strong'
                        }`}
                    >
                        {isActive ? <><Square aria-hidden="true" className="w-4 h-4 fill-current" /> Stop</> : <><Play aria-hidden="true" className="w-4 h-4 fill-current" /> Start</>}
                    </button>
                </div>
            </header>

            {(cameraError || systemError || historySaveError) && (
                <div role="alert" className={`mb-6 flex shrink-0 items-center gap-3 rounded-lg border px-4 py-3 transition-colors ${
                    systemError
                        ? 'border-danger/40 bg-danger-soft text-danger'
                        : historySaveError
                            ? 'border-outline bg-surface-soft text-ink'
                            : 'border-danger/40 bg-danger-soft text-danger'
                }`}>
                    <span aria-hidden="true" className="material-symbols-outlined">error</span>
                    <span className="text-sm font-medium">{systemError || historySaveError || cameraError}</span>
                </div>
            )}

            <div className="mb-4 md:hidden">
                <div className="surface-panel rounded-xl p-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
                        Live output
                    </p>
                    <p className="min-h-[2rem] font-headline text-2xl text-ink">
                        {activeDisplayText || 'Waiting for gesture...'}
                    </p>
                    <p className="mt-2 text-xs text-muted">
                        {detectorStatus === 'no_hand'
                            ? 'Move one hand fully into frame'
                            : detectorStatus === 'detected'
                                ? `Transcript entries: ${transcript.length} · ${pipelineSource}`
                                : 'Align your hand inside the camera frame'}
                    </p>
                </div>
            </div>

            <div className="mb-6 grid min-h-[500px] grow grid-cols-1 gap-6 overflow-visible md:grid-cols-3 md:overflow-hidden">
                {/* Camera View */}
                <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-xl border border-outline bg-ink md:col-span-2 md:min-h-0">
                    {!isActive ? (
                        <div className="z-10 px-6 text-center text-background/70">
                            <span aria-hidden="true" className="material-symbols-outlined mb-4 text-6xl opacity-50">videocam_off</span>
                            <p>Camera is paused. Click Start to begin.</p>
                        </div>
                    ) : (
                        <>
                            {/* Hidden video element for capture */}
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0"
                            />
                            {/* Visible canvas for streaming & overlay */}
                            <canvas
                                ref={canvasRef}
                                width={640}
                                height={480}
                                className="absolute inset-0 h-full w-full scale-x-[-1] object-cover"
                            />
                            {/* SVG Overlay for landmarks representation or feedback */}
                            <div className="pointer-events-none absolute inset-0 scale-x-[-1]">
                                <RecognitionOverlay active={predictionData?.landmarks_detected} />
                            </div>

                            {/* Status Pill */}
                            <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full border border-background/20 bg-ink/85 px-3 py-1.5">
                                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${isConnected ? 'bg-primary' : 'bg-subtle'}`}></span>
                                <span role="status" className="font-mono text-xs uppercase tracking-wider text-background/80">
                                    {isConnected ? 'Connected' : 'Reconnecting...'}
                                </span>
                            </div>

                            <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-background/20 bg-ink/85 px-4 py-3 md:right-auto md:max-w-sm">
                                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-background/70">
                                    Live output
                                </p>
                                <p className="min-h-[1.75rem] font-headline text-xl leading-tight text-background md:text-2xl">
                                    {activeDisplayText || 'Waiting for gesture...'}
                                </p>
                                <p className="mt-1 text-xs text-background/60">
                                    {detectorStatus === 'no_hand'
                                        ? 'Move one hand fully into frame'
                                        : detectorStatus === 'detected'
                                            ? `Transcript entries: ${transcript.length} · ${pipelineSource}`
                                            : 'Align your hand inside the camera frame'}
                                </p>
                            </div>
                        </>
                    )}
                </div>

                {/* Panel with strict null-guards */}
                <div className="flex min-h-[260px] flex-col gap-4 overflow-visible md:overflow-hidden">
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={resetSession}
                            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-outline bg-surface px-4 py-2 text-sm font-semibold text-ink transition hover:bg-surface-soft focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                        >
                            <RotateCcw aria-hidden="true" className="h-4 w-4" />
                            Reset session
                        </button>
                        <span className="text-xs text-subtle">
                            {transcript.length > 0 ? `${transcript.length} captured entries` : 'No saved entries in this session yet'}
                        </span>
                    </div>
                    {predictionData ? (
                        <PredictionDisplay data={predictionData} useNlp={false} />
                    ) : (
                        <div className="surface-panel shrink-0 rounded-xl p-6">
                            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-subtle">Detector status</p>
                            <p className="text-lg font-semibold text-ink">
                                {detectorStatus === 'no_hand'
                                    ? 'Hand not detected'
                                    : detectorStatus === 'error'
                                        ? 'Prediction error'
                                        : detectorStatus === 'searching'
                                            ? 'Searching for hand...'
                                            : 'Awaiting data...'}
                            </p>
                            <p className="mt-2 text-sm text-muted">
                                {detectorStatus === 'no_hand'
                                    ? 'Try moving your hand farther from the camera with your full palm visible.'
                                    : detectorStatus === 'error'
                                        ? 'The backend responded, but prediction did not complete.'
                                        : 'Start the camera and keep one well-lit hand centered in frame.'}
                            </p>
                        </div>
                    )}
                    <div className="min-h-0 flex-1">
                        <TranscriptPanel entries={transcript} onClear={resetSession} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LiveRecognition;
