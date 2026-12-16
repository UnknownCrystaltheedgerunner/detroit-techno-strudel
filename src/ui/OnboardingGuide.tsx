import { Check, ChevronLeft, ChevronRight, HelpCircle, Move, X } from 'lucide-react';

export const ONBOARDING_STORAGE_KEY = 'detroit-strudel:onboarding-dismissed:v1';

export interface OnboardingStep {
  id: 'style' | 'generate-play' | 'xy-fluid' | 'save-export';
  badge: string;
  title: string;
  targetHint: string;
  bullets: string[];
}

export const ONBOARDING_STEPS: readonly OnboardingStep[] = [
  {
    id: 'style',
    badge: '01 / 04 · SOUND & STYLE',
    title: 'Pick your Techno Style & Sound Pack',
    targetHint: 'Top Bar · Techno style / Sound pack',
    bullets: [
      'Choose from 3 Techno engines in Techno style: Detroit 909 / Acid 303, Berlin Hard Techno, or Hypnotic / Minimal Techno.',
      'Switch Sound pack to Berlin Rave 140 Pack for heavier club kicks, rolling rave bass, supersaws, and bus glue compression.',
    ],
  },
  {
    id: 'generate-play',
    badge: '02 / 04 · GENERATE & PLAY',
    title: 'Generate a fresh groove and hit Play',
    targetHint: 'Top Bar · Generate / Play',
    bullets: [
      'Click Generate to procedurally compose a new key, rhythm, and 6-track arrangement — fresh every time.',
      'Press Play to start. Toggle M / S / 🎲 on any track card below, or open 16-Step & Arrange to reshape the loop live.',
    ],
  },
  {
    id: 'xy-fluid',
    badge: '03 / 04 · TOUCH THE FLUID',
    title: 'Drag across the Thermal Fluid to sculpt sound',
    targetHint: 'Open Canvas · Press & drag anywhere on the fluid below',
    bullets: [
      'Drag Left / Right (X): sweeps a 24dB resonant low-pass filter from deep underwater sub (95Hz) to wide open.',
      'Drag Up / Down (Y): opens a BPM-synced Dub Delay space wash. Release to glide cleanly back.',
    ],
  },
  {
    id: 'save-export',
    badge: '04 / 04 · FAVORITE & EXPORT',
    title: 'Save to Library & Export lossless WAV',
    targetHint: 'Bottom Rack · Favorite / Library / Export WAV',
    bullets: [
      'Click Favorite to bookmark your full 6-track rack into Library (named Style · DateCode by default; rename or load anytime).',
      'Export WAV (When Stopped): auto-plays from 0:00 and records the full 45s track, downloading automatically at the end.',
      'Export WAV (While Playing): captures your live performance immediately (including XY sweeps & track edits) until you click Save WAV or Stop.',
    ],
  },
] as const;

export function hasDismissedOnboarding(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return true;
    }
    return window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === '1';
  } catch {
    return true;
  }
}

export function markOnboardingDismissed(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, '1');
    }
  } catch {
    // Ignore storage errors
  }
}

interface OnboardingGuideProps {
  isOpen: boolean;
  stepIndex: number;
  hasDraggedFluid: boolean;
  onStepChange: (nextIndex: number) => void;
  onClose: () => void;
}

export function OnboardingGuide({
  isOpen,
  stepIndex,
  hasDraggedFluid,
  onStepChange,
  onClose,
}: OnboardingGuideProps) {
  if (!isOpen) {
    return null;
  }

  const safeIndex = Math.min(Math.max(stepIndex, 0), ONBOARDING_STEPS.length - 1);
  const step = ONBOARDING_STEPS[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === ONBOARDING_STEPS.length - 1;
  const isXyStep = step.id === 'xy-fluid';

  return (
    <>
      {isXyStep && !hasDraggedFluid ? (
        <div className="xy-guide-stage-cue" aria-hidden="true">
          <div className="xy-guide-puck">
            <Move size={15} />
          </div>
          <span className="xy-guide-cue-label">PRESS &amp; DRAG HERE</span>
        </div>
      ) : null}

      <aside
        className={`onboarding-card${isXyStep ? ' docked-top' : ''}`}
        role="dialog"
        aria-label="Quick start guide"
        aria-live="polite"
      >
        <div className="onboarding-header">
          <span className="onboarding-badge">
            <HelpCircle size={12} aria-hidden="true" />
            {step.badge}
          </span>
          <button type="button" className="onboarding-close" aria-label="Close guide" onClick={onClose}>
            <X size={14} aria-hidden="true" />
          </button>
        </div>

        <h2 className="onboarding-title">{step.title}</h2>
        <div className="onboarding-target">{step.targetHint}</div>

        <ul className="onboarding-bullets">
          {step.bullets.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>

        {isXyStep ? (
          <div className={`onboarding-live-check${hasDraggedFluid ? ' done' : ''}`}>
            {hasDraggedFluid ? (
              <>
                <Check size={13} aria-hidden="true" />
                <span>Fluid modulation detected — feel the filter &amp; dub space respond!</span>
              </>
            ) : (
              <>
                <Move size={13} aria-hidden="true" />
                <span>Try it now: press and drag anywhere on the open fluid below</span>
              </>
            )}
          </div>
        ) : null}

        <div className="onboarding-footer">
          <div className="onboarding-dots" aria-hidden="true">
            {ONBOARDING_STEPS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                tabIndex={-1}
                className={`onboarding-dot${idx === safeIndex ? ' active' : ''}`}
                onClick={() => onStepChange(idx)}
              />
            ))}
          </div>

          <div className="onboarding-actions">
            <button type="button" className="onboarding-skip" onClick={onClose}>
              Skip
            </button>
            {!isFirst ? (
              <button type="button" onClick={() => onStepChange(safeIndex - 1)}>
                <ChevronLeft size={13} aria-hidden="true" />
                Back
              </button>
            ) : null}
            {isLast ? (
              <button type="button" className="onboarding-primary" onClick={onClose}>
                Start Playing
              </button>
            ) : (
              <button type="button" className="onboarding-primary" onClick={() => onStepChange(safeIndex + 1)}>
                Next
                <ChevronRight size={13} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
