import { Code2, Play, Square, Wand2 } from 'lucide-react';
import { SOUND_PACK_LIST, type SoundPackId } from '../music/soundPacks';
import { TEMPLATES } from '../music/templates';
import type { MusicMode, TechnoStyleId, VisualModeId } from '../types/music';

interface ControlsProps {
  visualMode: VisualModeId;
  musicMode: MusicMode;
  technoStyle: TechnoStyleId;
  soundPackId: SoundPackId;
  templateId: string;
  aiApiUrl: string;
  aiApiKey: string;
  aiModel: string;
  sectionLabel: string;
  isPlaying: boolean;
  isConsoleOpen: boolean;
  onVisualModeChange: (mode: VisualModeId) => void;
  onMusicModeChange: (mode: MusicMode) => void;
  onTechnoStyleChange: (style: TechnoStyleId) => void;
  onSoundPackChange: (packId: SoundPackId) => void;
  onTemplateChange: (id: string) => void;
  onAiApiUrlChange: (url: string) => void;
  onAiApiKeyChange: (key: string) => void;
  onAiModelChange: (model: string) => void;
  onGenerate: () => void;
  onPlay: () => void;
  onStop: () => void;
  onToggleConsole: () => void;
}

export function Controls({
  visualMode,
  musicMode,
  technoStyle,
  soundPackId,
  templateId,
  aiApiUrl,
  aiApiKey,
  aiModel,
  sectionLabel,
  isPlaying,
  isConsoleOpen,
  onVisualModeChange,
  onMusicModeChange,
  onTechnoStyleChange,
  onSoundPackChange,
  onTemplateChange,
  onAiApiUrlChange,
  onAiApiKeyChange,
  onAiModelChange,
  onGenerate,
  onPlay,
  onStop,
  onToggleConsole,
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

      {musicMode === 'template' ? (
        <label>
          Template
          <select value={templateId} onChange={(event) => onTemplateChange(event.target.value)}>
            {TEMPLATES.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <label>
          Techno style
          <select
            value={technoStyle}
            onChange={(event) => onTechnoStyleChange(event.target.value as TechnoStyleId)}
          >
            <option value="detroit-acid">Detroit 909 / Acid 303</option>
            <option value="berlin-rumble">Berlin Hard Techno</option>
            <option value="hypnotic-minimal">Hypnotic / Minimal Techno</option>
          </select>
        </label>
      )}

      <label className={soundPackId === 'berlin-rave-140' ? 'pack-active-field' : ''}>
        Sound pack
        <select
          value={soundPackId}
          onChange={(event) => onSoundPackChange(event.target.value as SoundPackId)}
        >
          {SOUND_PACK_LIST.map((pack) => (
            <option key={pack.id} value={pack.id}>
              {pack.name}
            </option>
          ))}
        </select>
      </label>

      {musicMode === 'ai' ? (
        <div className="ai-api-settings" aria-label="AI rewrite settings">
          <label>
            Model API URL
            <input
              type="url"
              value={aiApiUrl}
              placeholder="https://api.openai.com/v1/chat/completions"
              onChange={(event) => onAiApiUrlChange(event.target.value)}
            />
          </label>
          <label>
            API key
            <input
              type="password"
              value={aiApiKey}
              placeholder="sk-..."
              autoComplete="off"
              onChange={(event) => onAiApiKeyChange(event.target.value)}
            />
          </label>
          <label>
            Model
            <input
              value={aiModel}
              placeholder="model id"
              onChange={(event) => onAiModelChange(event.target.value)}
            />
          </label>
        </div>
      ) : null}

      <button type="button" onClick={onGenerate}>
        <Wand2 size={16} aria-hidden="true" />
        Generate
      </button>

      <button type="button" onClick={isPlaying ? onStop : onPlay}>
        {isPlaying ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        {isPlaying ? 'Stop' : 'Play'}
      </button>

      <button
        type="button"
        className={`code-toggle-btn${isConsoleOpen ? ' active' : ''}`}
        aria-pressed={isConsoleOpen}
        onClick={onToggleConsole}
      >
        <Code2 size={15} aria-hidden="true" />
        Code
      </button>
    </nav>
  );
}
