import type { ArrangementSection } from '../types/music';

const sectionDefinitions = [
  { id: 'intro', label: 'Intro', start: 0, end: 8, energy: 0.28 },
  { id: 'groove', label: 'Groove', start: 8, end: 18, energy: 0.58 },
  { id: 'peak', label: 'Peak', start: 18, end: 30, energy: 0.92 },
  { id: 'break', label: 'Break', start: 30, end: 38, energy: 0.42 },
  { id: 'outro', label: 'Outro', start: 38, end: 45, energy: 0.2 },
] satisfies ArrangementSection[];

export const ARRANGEMENT_SECTIONS: readonly Readonly<ArrangementSection>[] = Object.freeze(
  sectionDefinitions.map((section) => Object.freeze({ ...section })),
);

export function cloneArrangementSections(): ArrangementSection[] {
  return ARRANGEMENT_SECTIONS.map((section) => ({ ...section }));
}

export function getSectionAtTime(seconds: number): ArrangementSection {
  const clampedSeconds = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const section =
    ARRANGEMENT_SECTIONS.find((candidate) => clampedSeconds >= candidate.start && clampedSeconds < candidate.end) ??
    ARRANGEMENT_SECTIONS[ARRANGEMENT_SECTIONS.length - 1];

  return { ...section };
}

export function getEnergyAtTime(seconds: number): number {
  return getSectionAtTime(seconds).energy;
}
