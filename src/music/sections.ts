import type { ArrangementSection } from '../types/music';

export const ARRANGEMENT_SECTIONS: ArrangementSection[] = [
  { id: 'intro', label: 'Intro', start: 0, end: 8, energy: 0.28 },
  { id: 'groove', label: 'Groove', start: 8, end: 18, energy: 0.58 },
  { id: 'peak', label: 'Peak', start: 18, end: 30, energy: 0.92 },
  { id: 'break', label: 'Break', start: 30, end: 38, energy: 0.42 },
  { id: 'outro', label: 'Outro', start: 38, end: 45, energy: 0.2 },
];

export function getSectionAtTime(seconds: number): ArrangementSection {
  return (
    ARRANGEMENT_SECTIONS.find((section) => seconds >= section.start && seconds < section.end) ??
    ARRANGEMENT_SECTIONS[ARRANGEMENT_SECTIONS.length - 1]
  );
}

export function getEnergyAtTime(seconds: number): number {
  return getSectionAtTime(seconds).energy;
}
