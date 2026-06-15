import { TECHNO_KIT_SAMPLE_MAP_PATH, TECHNO_KIT_SAMPLES } from './technoKit';
import type { GeneratedPiece, GenerationInput, MusicGenerator } from '../types/music';

export interface AIRewriteResult {
  title: string;
  strudelCode: string;
  notes?: string[];
  riskLevel?: 'safe' | 'experimental';
}

export interface AIRewriteClient {
  rewrite(piece: GeneratedPiece, input: GenerationInput): Promise<AIRewriteResult>;
}

export interface DirectModelRewriteSettings {
  endpoint: string;
  apiKey: string;
  model: string;
}

function includesAnySample(code: string, samples: readonly string[]) {
  return samples.some((sample) => code.includes(sample));
}

function isUsableStrudelRewrite(code: string) {
  return (
    code.includes('arrangement: 45s') &&
    code.includes('style: Detroit 909 pressure + industrial club weight') &&
    code.includes(`samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')`) &&
    !code.includes('github:tidalcycles/dirt-samples') &&
    code.includes('setcps') &&
    code.includes('stack(') &&
    code.includes('Engine') &&
    code.includes('Rumble') &&
    code.includes('Pressure') &&
    code.includes('Fracture') &&
    code.includes('Stabs') &&
    includesAnySample(code, TECHNO_KIT_SAMPLES.kicks) &&
    includesAnySample(code, TECHNO_KIT_SAMPLES.rumbles) &&
    includesAnySample(code, TECHNO_KIT_SAMPLES.hats) &&
    includesAnySample(code, [...TECHNO_KIT_SAMPLES.snaresClaps, ...TECHNO_KIT_SAMPLES.percussion]) &&
    includesAnySample(code, TECHNO_KIT_SAMPLES.stabs)
  );
}

export class AIRewriteGenerator implements MusicGenerator {
  constructor(
    private readonly baseGenerator: MusicGenerator,
    private readonly client?: AIRewriteClient,
  ) {}

  async generate(input: GenerationInput): Promise<GeneratedPiece> {
    const localPiece = await this.baseGenerator.generate(input);

    if (!this.client) {
      return localPiece;
    }

    try {
      const rewrite = await this.client.rewrite(localPiece, input);

      if (!isUsableStrudelRewrite(rewrite.strudelCode)) {
        return localPiece;
      }

      return {
        ...localPiece,
        id: `ai-${localPiece.id}`,
        title: rewrite.title || localPiece.title,
        strudelCode: rewrite.strudelCode,
      };
    } catch (error) {
      console.warn('AI rewrite failed; using local generated piece.', error);
      return localPiece;
    }
  }
}

export function createEndpointRewriteClient(endpoint?: string): AIRewriteClient | undefined {
  if (!endpoint) {
    return undefined;
  }

  return {
    async rewrite(piece, input) {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          piece,
          input,
          brief:
            `Rewrite this Strudel code as a Detroit 909 pressure + industrial club weight 45 second sketch. Preserve arrangement: 45s, setcps, stack(), samples('${TECHNO_KIT_SAMPLE_MAP_PATH}'), Engine, Rumble, Pressure, Fracture, Stabs, FX, and Thermal Fluid visual intent. Do not use github:tidalcycles/dirt-samples or default Dirt sample names.`,
        }),
      });

      if (!response.ok) {
        throw new Error(`AI rewrite endpoint failed with ${response.status}`);
      }

      return (await response.json()) as AIRewriteResult;
    },
  };
}

function extractJsonObject(content: string) {
  const trimmed = content.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const jsonText = fencedMatch?.[1] ?? trimmed;
  const start = jsonText.indexOf('{');
  const end = jsonText.lastIndexOf('}');

  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Model response did not contain a JSON object');
  }

  return JSON.parse(jsonText.slice(start, end + 1)) as AIRewriteResult;
}

export function createDirectModelRewriteClient(settings: DirectModelRewriteSettings): AIRewriteClient | undefined {
  const endpoint = settings.endpoint.trim();
  const apiKey = settings.apiKey.trim();
  const model = settings.model.trim();

  if (!endpoint || !apiKey || !model) {
    return undefined;
  }

  return {
    async rewrite(piece, input) {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature: 0.75,
          messages: [
            {
              role: 'system',
              content:
                'You rewrite Strudel live-coding music. Return JSON only with title, strudelCode, notes, riskLevel. Do not explain outside JSON.',
            },
            {
              role: 'user',
              content: JSON.stringify({
                brief:
                  `Rewrite this Strudel code as a Detroit 909 pressure + industrial club weight 45 second sketch. Preserve arrangement: 45s, style: Detroit 909 pressure + industrial club weight, setcps, stack(), samples('${TECHNO_KIT_SAMPLE_MAP_PATH}'), Engine, Rumble, Pressure, Fracture, Stabs, FX, and Thermal Fluid visual intent. Keep the result playable in Strudel. Do not use github:tidalcycles/dirt-samples or default Dirt sample names.`,
                input,
                piece,
              }),
            },
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`Direct model API failed with ${response.status}`);
      }

      const payload = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
        title?: string;
        strudelCode?: string;
        notes?: string[];
        riskLevel?: 'safe' | 'experimental';
      };

      if (typeof payload.strudelCode === 'string') {
        return payload as AIRewriteResult;
      }

      const content = payload.choices?.[0]?.message?.content;

      if (!content) {
        throw new Error('Direct model API response did not include message content');
      }

      return extractJsonObject(content);
    },
  };
}
