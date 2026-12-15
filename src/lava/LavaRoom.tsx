import { Pause, Play, Shuffle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { LavaLampStage } from './LavaLampStage';
import { DEFAULT_LAVA_PALETTE_ID, LAVA_PALETTE_BY_ID, LAVA_PALETTES, type LavaPaletteId } from './lavaPalettes';

function randomInRange(min: number, max: number) {
  return Number((min + Math.random() * (max - min)).toFixed(2));
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function LavaRoom() {
  const [paletteId, setPaletteId] = useState<LavaPaletteId>(DEFAULT_LAVA_PALETTE_ID);
  const [speed, setSpeed] = useState(0.85);
  const [viscosity, setViscosity] = useState(0.58);
  const [glow, setGlow] = useState(1.18);
  const [isPaused, setIsPaused] = useState(false);
  const palette = LAVA_PALETTE_BY_ID[paletteId];
  const [primaryColor, secondaryColor] = palette.colors;
  const previewStyle = useMemo(
    () => ({
      background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
    }),
    [primaryColor, secondaryColor],
  );

  const randomize = () => {
    const nextPalette = LAVA_PALETTES[Math.floor(Math.random() * LAVA_PALETTES.length)];

    setPaletteId(nextPalette.id);
    setSpeed(randomInRange(0.35, 1.8));
    setViscosity(randomInRange(0.2, 1));
    setGlow(randomInRange(0.5, 2));
  };

  return (
    <main className="lava-room">
      <LavaLampStage
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
        speed={speed}
        viscosity={viscosity}
        glow={glow}
        isPaused={isPaused}
      />

      <section className="lava-title" aria-label="Lava Room identity">
        <p>Digital lava lamp</p>
        <h1>Lava Room</h1>
      </section>

      <form className="lava-controls" aria-label="Lava Room controls">
        <label className="lava-field lava-field-palette">
          <span>Color pair</span>
          <span className="lava-palette-row">
            <span className="lava-palette-preview" style={previewStyle} aria-hidden="true" />
            <select value={paletteId} onChange={(event) => setPaletteId(event.target.value as LavaPaletteId)}>
              {LAVA_PALETTES.map((nextPalette) => (
                <option key={nextPalette.id} value={nextPalette.id}>
                  {nextPalette.name}
                </option>
              ))}
            </select>
          </span>
        </label>

        <label className="lava-field">
          <span>Speed</span>
          <input
            type="number"
            min="0.35"
            max="1.8"
            step="0.05"
            value={speed}
            onChange={(event) => setSpeed(clamp(event.currentTarget.valueAsNumber || 0.35, 0.35, 1.8))}
          />
        </label>

        <label className="lava-field">
          <span>Viscosity</span>
          <input
            type="number"
            min="0.2"
            max="1"
            step="0.05"
            value={viscosity}
            onChange={(event) => setViscosity(clamp(event.currentTarget.valueAsNumber || 0.2, 0.2, 1))}
          />
        </label>

        <label className="lava-field">
          <span>Glow</span>
          <input
            type="number"
            min="0.5"
            max="2"
            step="0.05"
            value={glow}
            onChange={(event) => setGlow(clamp(event.currentTarget.valueAsNumber || 0.5, 0.5, 2))}
          />
        </label>

        <button type="button" className="lava-icon-button" onClick={() => setIsPaused((current) => !current)}>
          {isPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          {isPaused ? 'Resume' : 'Pause'}
        </button>

        <button type="button" className="lava-icon-button" onClick={randomize}>
          <Shuffle size={16} aria-hidden="true" />
          Randomize
        </button>
      </form>
    </main>
  );
}
