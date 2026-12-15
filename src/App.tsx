import { useCallback, useRef, useState } from 'react';
import { AIRewriteGenerator, createDirectModelRewriteClient } from './music/aiRewriteGenerator';
import { RuleBasedDetroitGenerator } from './music/ruleBasedGenerator';
import { TemplateVariantGenerator } from './music/templateGenerator';
import { TEMPLATES } from './music/templates';
import { StrudelConsole, type StrudelConsoleHandle } from './strudel/StrudelConsole';
import { usePieceTimeline } from './timeline/usePieceTimeline';
import type { GeneratedPiece, MusicMode, TechnoStyleId, VisualModeId } from './types/music';
import { Controls } from './ui/Controls';
import { VisualStage } from './visuals/VisualStage';

const ruleGenerator = new RuleBasedDetroitGenerator();
const templateGenerator = new TemplateVariantGenerator();

const STYLE_DEFAULT_BPM: Record<TechnoStyleId, number> = {
  'detroit-acid': 136,
  'berlin-rumble': 144,
  'hypnotic-minimal': 132,
};

export function App() {
  const [visualMode, setVisualMode] = useState<VisualModeId>('thermal-fluid');
  const [musicMode, setMusicMode] = useState<MusicMode>('generate');
  const [technoStyle, setTechnoStyle] = useState<TechnoStyleId>('detroit-acid');
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [aiApiUrl, setAiApiUrl] = useState('');
  const [aiApiKey, setAiApiKey] = useState('');
  const [aiModel, setAiModel] = useState('');
  const [piece, setPiece] = useState<GeneratedPiece | null>(null);
  const [code, setCode] = useState(TEMPLATES[0].code);
  const [isConsoleOpen, setIsConsoleOpen] = useState(() =>
    typeof window === 'undefined' || typeof window.matchMedia !== 'function'
      ? true
      : !window.matchMedia('(max-width: 860px)').matches,
  );
  const strudelRef = useRef<StrudelConsoleHandle>(null);
  const stopStrudel = useCallback(async () => {
    await strudelRef.current?.stop();
  }, []);
  const timeline = usePieceTimeline(piece?.durationSeconds ?? 45, piece?.bpm ?? STYLE_DEFAULT_BPM[technoStyle], stopStrudel);

  const generate = async () => {
    await strudelRef.current?.stop();
    const selectedTemplate = TEMPLATES.find((template) => template.id === templateId) ?? TEMPLATES[0];
    const aiRewriteGenerator = new AIRewriteGenerator(
      ruleGenerator,
      createDirectModelRewriteClient({ apiKey: aiApiKey, endpoint: aiApiUrl, model: aiModel }),
    );
    const generator = musicMode === 'template' ? templateGenerator : musicMode === 'ai' ? aiRewriteGenerator : ruleGenerator;
    const nextPiece = await generator.generate({
      seed: `${Date.now()}-${Math.random().toString(16).slice(2)}-${performance.now()}`,
      bpm: musicMode === 'template' ? selectedTemplate.defaultBpm : STYLE_DEFAULT_BPM[technoStyle],
      visualMode,
      intensity: 0.78,
      style: technoStyle,
      templateId,
    });

    setPiece(nextPiece);
    setCode(nextPiece.strudelCode);
    timeline.stop();
  };

  const handlePlay = async () => {
    const canStartTimeline = (await strudelRef.current?.play()) ?? true;

    if (canStartTimeline) {
      timeline.play();
    }
  };

  const handleStop = async () => {
    await strudelRef.current?.stop();
    timeline.stop();
  };

  return (
    <main className="app-shell">
      <VisualStage
        mode={visualMode}
        snapshot={timeline.snapshot}
        snapshotRef={timeline.snapshotRef}
        visualHints={piece?.visualHints ?? []}
        isPlaying={timeline.isPlaying}
        glassLayoutKey={`${musicMode}-${isConsoleOpen}`}
      />
      <Controls
        visualMode={visualMode}
        musicMode={musicMode}
        technoStyle={technoStyle}
        templateId={templateId}
        aiApiUrl={aiApiUrl}
        aiApiKey={aiApiKey}
        aiModel={aiModel}
        sectionLabel={timeline.section.label}
        isPlaying={timeline.isPlaying}
        onVisualModeChange={setVisualMode}
        onMusicModeChange={setMusicMode}
        onTechnoStyleChange={setTechnoStyle}
        onTemplateChange={setTemplateId}
        onAiApiUrlChange={setAiApiUrl}
        onAiApiKeyChange={setAiApiKey}
        onAiModelChange={setAiModel}
        onGenerate={generate}
        onPlay={handlePlay}
        onStop={handleStop}
      />
      <button
        type="button"
        className="console-toggle"
        aria-pressed={isConsoleOpen}
        onClick={() => setIsConsoleOpen((current) => !current)}
      >
        Code
      </button>
      <StrudelConsole ref={strudelRef} code={code} onCodeChange={setCode} isOpen={isConsoleOpen} />
    </main>
  );
}
