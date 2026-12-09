import React, { useCallback, useEffect, useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Button from '../components/ui/Button';
import { MarketingNav, SiteFooter } from '../components/ui/PageChrome';
import { API_BASE_URL } from '../utils/constants';

const sampleClipUrl = `${API_BASE_URL}/static/animations/Hello.mp4`;
const introKey = 'sign-bridge-intro-seen';
const easeOut = [0.22, 1, 0.36, 1];

const steps = [
  {
    title: 'Show a sign',
    body: 'Allow camera access and sign toward the camera. The translator follows your hand positions in the video.',
  },
  {
    title: 'Read the match',
    body: 'The matched word appears on screen and is added to your transcript. You can clear it and start again.',
  },
  {
    title: 'Go the other way',
    body: 'On the text to sign page, type a word and watch its clip. If no clip matches, the page says so.',
  },
];

const status = {
  works: [
    'Accounts, history and support form, when the backend and MongoDB are running.',
    'Text to sign for words in the clip library.',
    'Learn mode, with practice and test screens.',
  ],
  notBuilt: [
    'Speech input. Speaking a sentence into the app is not implemented yet.',
    'A 3D avatar. Sign playback uses recorded clips.',
  ],
  notMeasured: [
    'Recognition accuracy. No figure is published until it is measured on a held-out set of signs.',
    'Response time on a typical laptop or phone.',
  ],
};

function Intro({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 550);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-background"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: easeOut }}
    >
      <motion.span
        className="h-1 w-24 origin-left bg-primary"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.5, ease: easeOut }}
      />
    </motion.div>
  );
}

function RevealLine({ children, delay, reduceMotion, revealed }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span
        className="block"
        initial={reduceMotion ? false : { y: '105%' }}
        animate={revealed ? { y: 0 } : { y: '105%' }}
        transition={{ duration: 0.9, delay, ease: easeOut }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export default function Landing() {
  const reduceMotion = useReducedMotion();
  const [clipState, setClipState] = useState('checking');
  const [introDone, setIntroDone] = useState(() => sessionStorage.getItem(introKey) === '1');
  const showIntro = !introDone && !reduceMotion;
  const revealed = introDone || reduceMotion;

  const finishIntro = useCallback(() => {
    sessionStorage.setItem(introKey, '1');
    setIntroDone(true);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(sampleClipUrl, { method: 'HEAD', signal: controller.signal })
      .then((response) => setClipState(response.ok ? 'ready' : 'failed'))
      .catch((error) => {
        if (error.name !== 'AbortError') setClipState('failed');
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="paper min-h-screen">
      <AnimatePresence>{showIntro && <Intro onDone={finishIntro} />}</AnimatePresence>

      <MarketingNav />

      <main>
        <section className="relative isolate flex min-h-[calc(100svh-4rem)] overflow-hidden bg-ink">
          <video
            aria-hidden="true"
            className="absolute inset-0 -z-10 h-full w-full object-cover"
            autoPlay
            loop
            muted
            playsInline
            poster="/media/hero-signing-poster.jpg"
            src={reduceMotion ? undefined : '/media/hero-signing.mp4'}
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink/70" />

          <div className="section-container flex flex-col justify-between gap-16 py-12 md:py-16">
            <h1 className="font-headline text-5xl leading-[0.98] tracking-tight text-background md:text-7xl">
              <RevealLine delay={0} reduceMotion={reduceMotion} revealed={revealed}>Sign to text.</RevealLine>
              <RevealLine delay={0.12} reduceMotion={reduceMotion} revealed={revealed}>Text to sign.</RevealLine>
            </h1>

            <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <p className="max-w-md text-base leading-7 text-background/85 md:text-lg">
                Sign Bridge reads ASL hand signs from a webcam and plays sign clips for typed words.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button size="lg" to="/translator">
                  Open the translator
                </Button>
                <Button size="lg" to="/signup" variant="secondary">
                  Create an account
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="section-container py-16">
          <figure className="mx-auto max-w-3xl space-y-3">
            <img
              alt="Two people learning American Sign Language together"
              className="aspect-[4/3] w-full rounded-xl object-cover"
              loading="lazy"
              src="/media/girls-learning-sign-language.jpg"
            />
            <figcaption className="text-sm text-subtle">
              Photo: David Fulmer, CC BY 2.0, via Wikimedia Commons.
            </figcaption>
          </figure>
        </section>

        <section className="section-container py-16">
          <figure className="mx-auto max-w-3xl space-y-3">
            <div className="surface-panel overflow-hidden rounded-xl">
              {clipState === 'ready' && (
                <video
                  aria-label="Sample sign clip for the word Hello"
                  className="aspect-video w-full bg-surface-container-lowest object-cover"
                  controls
                  muted
                  playsInline
                  preload="metadata"
                  src={sampleClipUrl}
                />
              )}
              {clipState === 'checking' && (
                <p aria-live="polite" className="flex aspect-video items-center justify-center p-6 text-center text-sm text-muted">
                  Loading the sample clip.
                </p>
              )}
              {clipState === 'failed' && (
                <p className="flex aspect-video items-center justify-center p-6 text-center text-sm text-muted">
                  The sample clip could not load. The backend may be offline.
                </p>
              )}
            </div>
            <figcaption className="text-sm text-subtle">Sample clip from the sign library: “Hello”.</figcaption>
          </figure>
        </section>

        <section className="border-t border-outline" id="how-it-works">
          <div className="section-container py-16">
            <h2 className="font-headline text-2xl tracking-tight text-ink md:text-3xl">How it works</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {steps.map((step, index) => (
                <li className="space-y-3 border-t border-outline pt-6" key={step.title}>
                  <span className="font-headline text-2xl text-primary">{index + 1}</span>
                  <h3 className="font-headline text-2xl text-ink">{step.title}</h3>
                  <p className="text-base leading-7 text-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t border-outline bg-surface-container-low">
          <div className="section-container grid gap-10 py-16 md:grid-cols-3">
            <div>
              <h2 className="font-headline text-2xl text-ink">Works now</h2>
              <ul className="mt-4 space-y-3 text-base text-muted">
                {status.works.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-headline text-2xl text-ink">Not built yet</h2>
              <ul className="mt-4 space-y-3 text-base text-muted">
                {status.notBuilt.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-headline text-2xl text-ink">Not measured yet</h2>
              <ul className="mt-4 space-y-3 text-base text-muted">
                {status.notMeasured.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
