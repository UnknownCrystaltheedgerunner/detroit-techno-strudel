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

function isUsableStrudelRewrite(code: string) {
  return (
    code.includes('arrangement: 45s') &&
    code.includes('style: high-pressure electro-techno') &&
    code.includes('setcps') &&
    code.includes('stack(') &&
    code.includes('RobotBass')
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
            'Rewrite this Strudel code as a Jeff Mills-inspired high-pressure electro-techno 45 second sketch. Preserve arrangement: 45s, setcps, stack(), RobotBass, Fracture, Engine, and Thermal Fluid visual intent.',
        }),
      });

      if (!response.ok) {
        throw new Error(`AI rewrite endpoint failed with ${response.status}`);
      }

      return (await response.json()) as AIRewriteResult;
    },
  };
}
