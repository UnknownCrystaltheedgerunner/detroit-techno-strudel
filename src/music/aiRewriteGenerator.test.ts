import { describe, expect, it, vi } from 'vitest';
import { AIRewriteGenerator, createDirectModelRewriteClient, type AIRewriteClient } from './aiRewriteGenerator';
import { TECHNO_KIT_SAMPLE_MAP_PATH } from './technoKit';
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
// style: Detroit 909 pressure + industrial club weight
setcps(144/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine
  s("kick_hard*4"),
  // Rumble
  s("rumble_c"),
  // Pressure
  s("hat_metal*8"),
  // Fracture
  s("rim_short snare_snap"),
  // Stabs
  s("stab_dark")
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
// style: Detroit 909 pressure + industrial club weight
setcps(144/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine
  s("kick_hard*4"),
  // Rumble
  s("rumble_tail"),
  // Pressure
  s("hat_metal*8"),
  // Fracture
  s("~ rim_short snare_snap ~ rim_short"),
  // Stabs
  s("stab_dark")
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
    expect(piece.strudelCode).toContain(`samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')`);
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

  it('falls back when the API rewrite depends on the old Dirt sample library', async () => {
    const basePiece = createBasePiece();
    const baseGenerator: MusicGenerator = { generate: vi.fn().mockResolvedValue(basePiece) };
    const client: AIRewriteClient = {
      rewrite: vi.fn().mockResolvedValue({
        title: 'Old Sample Pack Rewrite',
        strudelCode: `// Old Sample Pack Rewrite - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
setcps(144/60/4)
samples('github:tidalcycles/dirt-samples')
stack(
  // Engine
  s("bd*4"),
  // Rumble
  s("bd"),
  // Pressure
  s("hh*8"),
  // Fracture
  s("rim sn")
)`,
      }),
    };

    const piece = await new AIRewriteGenerator(baseGenerator, client).generate(input);

    expect(piece).toEqual(basePiece);
  });

  it('falls back when the API rewrite keeps default Dirt sample names with the local map', async () => {
    const basePiece = createBasePiece();
    const baseGenerator: MusicGenerator = { generate: vi.fn().mockResolvedValue(basePiece) };
    const client: AIRewriteClient = {
      rewrite: vi.fn().mockResolvedValue({
        title: 'Default Name Rewrite',
        strudelCode: `// Default Name Rewrite - arrangement: 45s
// style: Detroit 909 pressure + industrial club weight
setcps(144/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine
  s("bd*4"),
  // Rumble
  s("bd"),
  // Pressure
  s("hh*8"),
  // Fracture
  s("rim sn"),
  // Stabs
  s("cp")
)`,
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
// style: Detroit 909 pressure + industrial club weight
setcps(144/60/4)
samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')
stack(
  // Engine
  s("kick_hard*4"),
  // Rumble
  s("rumble_c"),
  // Pressure
  s("hat_metal*8"),
  // Fracture
  s("rim_short snare_snap")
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
    const request = fetchMock.mock.calls[0][1] as RequestInit;
    expect(String(request.body)).toContain(`samples('${TECHNO_KIT_SAMPLE_MAP_PATH}')`);
    expect(String(request.body)).not.toContain('RobotBass');
  });
});
