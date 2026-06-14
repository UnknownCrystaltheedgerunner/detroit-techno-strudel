import { describe, expect, it, vi } from 'vitest';
import { AIRewriteGenerator, createDirectModelRewriteClient, type AIRewriteClient } from './aiRewriteGenerator';
import type { GeneratedPiece, GenerationInput, MusicGenerator } from '../types/music';

const input: GenerationInput = {
  seed: 'api-seed',
  bpm: 144,
  visualMode: 'thermal-fluid',
  intensity: 0.9,
};

function createBasePiece(): GeneratedPiece {
  return {
    id: 'base-piece',
    title: 'Base Pressure',
    durationSeconds: 45,
    bpm: 144,
    strudelCode: `// Base Pressure - arrangement: 45s
// style: high-pressure electro-techno
setcps(144/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  s("bd*4"),
  note("c2 ~ eb2 c3").s("sawtooth")
)`,
    sections: [{ id: 'intro', label: 'Intro', start: 0, end: 8, energy: 0.28 }],
    visualHints: [{ at: 8, type: 'heat-bloom', strength: 0.9 }],
  };
}

describe('AIRewriteGenerator', () => {
  it('uses a validated API rewrite while preserving timing and visual metadata', async () => {
    const baseGenerator: MusicGenerator = { generate: vi.fn().mockResolvedValue(createBasePiece()) };
    const client: AIRewriteClient = {
      rewrite: vi.fn().mockResolvedValue({
        title: 'API Slam Revision',
        strudelCode: `// API Slam Revision - arrangement: 45s
// style: high-pressure electro-techno
setcps(144/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  // Engine
  s("bd*4"),
  // Fracture
  s("~ rim sn ~ rim"),
  // RobotBass
  note("c2 ~ c3 bb1").s("sawtooth")
)`,
        notes: ['tightened fracture grid'],
        riskLevel: 'safe',
      }),
    };

    const piece = await new AIRewriteGenerator(baseGenerator, client).generate(input);

    expect(piece.id).toBe('ai-base-piece');
    expect(piece.title).toBe('API Slam Revision');
    expect(piece.durationSeconds).toBe(45);
    expect(piece.sections[0].label).toBe('Intro');
    expect(piece.visualHints[0].type).toBe('heat-bloom');
    expect(piece.strudelCode).toContain('API Slam Revision');
  });

  it('falls back to the local piece when the API rewrite is invalid', async () => {
    const basePiece = createBasePiece();
    const baseGenerator: MusicGenerator = { generate: vi.fn().mockResolvedValue(basePiece) };
    const client: AIRewriteClient = {
      rewrite: vi.fn().mockResolvedValue({
        title: 'Broken',
        strudelCode: 's("bd")',
        notes: [],
        riskLevel: 'experimental',
      }),
    };

    const piece = await new AIRewriteGenerator(baseGenerator, client).generate(input);

    expect(piece).toEqual(basePiece);
  });

  it('calls a user-supplied OpenAI-compatible model API directly', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                title: 'Direct API Rewrite',
                strudelCode: `// Direct API Rewrite - arrangement: 45s
// style: high-pressure electro-techno
setcps(144/60/4)
stack(
  // RobotBass
  note("c2 ~ c3 bb1")
)`,
                notes: ['direct browser model call'],
                riskLevel: 'safe',
              }),
            },
          },
        ],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const client = createDirectModelRewriteClient({
      apiKey: 'sk-user-key',
      endpoint: 'https://example.com/v1/chat/completions',
      model: 'user-model',
    });
    const result = await client?.rewrite(createBasePiece(), input);

    expect(result?.title).toBe('Direct API Rewrite');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://example.com/v1/chat/completions',
      expect.objectContaining({
        method: 'POST',
        headers: {
          Authorization: 'Bearer sk-user-key',
          'Content-Type': 'application/json',
        },
      }),
    );
  });
});
