import { cloneArrangementSections } from './sections';
import { getTemplate } from './templates';
import type { GeneratedPiece, GenerationInput, MusicGenerator, VisualHint } from '../types/music';

export class TemplateVariantGenerator implements MusicGenerator {
  async generate(input: GenerationInput): Promise<GeneratedPiece> {
    const template = getTemplate(input.templateId ?? 'warehouse-vector');
    const bpm = Math.round(input.bpm || template.defaultBpm);
    const visualHints: VisualHint[] = [
      { at: 8, type: 'heat-bloom', strength: 0.55 },
      { at: 18, type: 'structure-snap', strength: input.intensity },
      { at: 30, type: 'density-drop', strength: 0.7 },
      { at: 38, type: 'nerve-pulse', strength: 0.45 },
    ];

    return {
      id: `template-${template.id}-${input.seed}`,
      title: `${template.name} Variation`,
      durationSeconds: 45,
      bpm,
      strudelCode: template.code.replace(/setcps\((\d+)\/60\/4\)/, `setcps(${bpm}/60/4)`),
      sections: cloneArrangementSections(),
      visualHints,
    };
  }
}
