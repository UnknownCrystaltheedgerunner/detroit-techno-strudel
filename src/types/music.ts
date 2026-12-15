import type { HTMLAttributes, Ref } from 'react';

export type VisualModeId = 'thermal-fluid';

export type MusicMode = 'generate' | 'template' | 'ai';

export type TechnoStyleId = 'detroit-acid' | 'berlin-rumble' | 'hypnotic-minimal';

export interface ArrangementSection {
  id: 'intro' | 'groove' | 'peak' | 'break' | 'outro';
  label: string;
  start: number;
  end: number;
  energy: number;
}

export interface VisualHint {
  at: number;
  type: 'heat-bloom' | 'structure-snap' | 'nerve-pulse' | 'density-drop';
  strength: number;
}

export interface GenerationInput {
  seed: string;
  bpm: number;
  visualMode: VisualModeId;
  intensity: number;
  style?: TechnoStyleId;
  templateId?: string;
}

export interface GeneratedPiece {
  id: string;
  title: string;
  durationSeconds: 45;
  bpm: number;
  strudelCode: string;
  sections: ArrangementSection[];
  visualHints: VisualHint[];
}

export interface MusicGenerator {
  generate(input: GenerationInput): Promise<GeneratedPiece>;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  defaultBpm: number;
  code: string;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'strudel-editor': HTMLAttributes<HTMLElement> & {
        code?: string;
        ref?: Ref<HTMLElement>;
      };
    }
  }
}
