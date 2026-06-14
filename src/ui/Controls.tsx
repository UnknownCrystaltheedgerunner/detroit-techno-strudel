import { Play, Square, Wand2 } from 'lucide-react';
import { TEMPLATES } from '../music/templates';
import type { MusicMode, VisualModeId } from '../types/music';

interface ControlsProps {
  visualMode: VisualModeId;
  musicMode: MusicMode;
  templateId: string;
  sectionLabel: string;
  isPlaying: boolean;
  onVisualModeChange: (mode: VisualModeId) => void;
  onMusicModeChange: (mode: MusicMode) => void;
  onTemplateChange: (id: string) => void;
  onGenerate: () => void;
  onPlay: () => void;
  onStop: () => void;
}

export function Controls({
  visualMode,
  musicMode,
  templateId,
  sectionLabel,
  isPlaying,
  onVisualModeChange,
  onMusicModeChange,
  onTemplateChange,
  onGenerate,
  onPlay,
  onStop,
}: ControlsProps) {
  return (
    <nav className="controls" aria-label="Instrument controls">
      <div className="brand-lockup">
        <span>Detroit Strudel</span>
        <strong>{sectionLabel}</strong>
      </div>

      <label>
        Visual mode
        <select value={visualMode} onChange={(event) => onVisualModeChange(event.target.value as VisualModeId)}>
          <option value="thermal-fluid">Thermal Fluid</option>
          <option value="assembly-ghost">Assembly Ghost</option>
          <option value="signal-organism">Signal Organism</option>
        </select>
      </label>

      <label>
        Music mode
        <select value={musicMode} onChange={(event) => onMusicModeChange(event.target.value as MusicMode)}>
          <option value="generate">Automatic</option>
          <option value="template">Template</option>
          <option value="ai">AI Rewrite</option>
        </select>
      </label>

      <label>
        Template
        <select
          value={templateId}
          disabled={musicMode !== 'template'}
          onChange={(event) => onTemplateChange(event.target.value)}
        >
          {TEMPLATES.map((template) => (
            <option key={template.id} value={template.id}>
              {template.name}
            </option>
          ))}
        </select>
      </label>

      <button type="button" onClick={onGenerate}>
        <Wand2 size={16} aria-hidden="true" />
        Generate
      </button>

      <button type="button" onClick={isPlaying ? onStop : onPlay}>
        {isPlaying ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        {isPlaying ? 'Stop' : 'Play'}
      </button>
    </nav>
  );
}
