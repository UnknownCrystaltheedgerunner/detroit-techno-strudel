import { useCallback, useEffect, useRef, useState } from 'react';
import {
  downloadAudioBlob,
  isAudioRecording,
  setAudioBpm,
  setClubGlueEnabled,
  startAudioRecording,
  stopAudioRecording,
  unlockMobileAudio,
} from './audio/strudelAudioBridge';
import { AIRewriteGenerator, createDirectModelRewriteClient } from './music/aiRewriteGenerator';
import {
  STYLE_META,
  compileRackToStrudel,
  createRackForStyle,
  cycleTrackStyle,
  rerollSingleTrack,
  toggleTrackMute,
  toggleTrackSection,
  toggleTrackSolo,
  toggleTrackStep,
  type ModularRackState,
  type SectionId,
  type TrackRoleId,
} from './music/modularRack';
import {
  addSavedProject,
  buildDefaultProjectName,
  deleteSavedProject,
  loadLiveSessionSnapshot,
  loadSavedProjects,
  renameSavedProject,
  saveLiveSessionSnapshot,
  type SavedProject,
} from './music/projectLibrary';
import { RuleBasedDetroitGenerator } from './music/ruleBasedGenerator';
import { cloneArrangementSections } from './music/sections';
import { getSoundPack, type SoundPackId } from './music/soundPacks';
import { TemplateVariantGenerator } from './music/templateGenerator';
import { TEMPLATES } from './music/templates';
import { StrudelConsole, type StrudelConsoleHandle } from './strudel/StrudelConsole';
import { usePieceTimeline } from './timeline/usePieceTimeline';
import type { GeneratedPiece, MusicMode, TechnoStyleId, VisualModeId } from './types/music';
import { Controls } from './ui/Controls';
import { ModularRack, type RackDrawerMode } from './ui/ModularRack';
import {
  ONBOARDING_STEPS,
  OnboardingGuide,
  hasDismissedOnboarding,
  markOnboardingDismissed,
} from './ui/OnboardingGuide';
import { VisualStage } from './visuals/VisualStage';

const ruleGenerator = new RuleBasedDetroitGenerator();
const templateGenerator = new TemplateVariantGenerator();

function buildPieceFromRack(rack: ModularRackState, code: string): GeneratedPiece {
  return {
    id: `rack-${rack.baseStyle}-${rack.bpm}`,
    title: rack.title,
    durationSeconds: 45,
    bpm: rack.bpm,
    strudelCode: code,
    sections: cloneArrangementSections(),
    visualHints: [
      { at: 8, type: 'heat-bloom', strength: 0.75 },
      { at: 18, type: 'structure-snap', strength: 0.92 },
      { at: 30, type: 'density-drop', strength: 0.65 },
      { at: 38, type: 'nerve-pulse', strength: 0.55 },
    ],
  };
}

function getInitialSession(): { rack: ModularRackState; code: string } {
  const captured = loadLiveSessionSnapshot();
  if (captured) {
    return captured;
  }
  const initialRack = createRackForStyle('detroit-acid', 'initial');
  return { rack: initialRack, code: compileRackToStrudel(initialRack) };
}

export function App() {
  const initialSessionRef = useRef<{ rack: ModularRackState; code: string } | null>(null);
  if (initialSessionRef.current === null) {
    initialSessionRef.current = getInitialSession();
  }

  const [visualMode, setVisualMode] = useState<VisualModeId>('thermal-fluid');
  const [musicMode, setMusicMode] = useState<MusicMode>('generate');
  const [technoStyle, setTechnoStyle] = useState<TechnoStyleId>(() => initialSessionRef.current!.rack.baseStyle);
  const [soundPackId, setSoundPackId] = useState<SoundPackId>(() => initialSessionRef.current!.rack.packId ?? 'core');
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [aiApiUrl, setAiApiUrl] = useState('');
  const [aiApiKey, setAiApiKey] = useState('');
  const [aiModel, setAiModel] = useState('');
  const [rack, setRack] = useState<ModularRackState>(() => initialSessionRef.current!.rack);
  const [drawerMode, setDrawerMode] = useState<RackDrawerMode>('compact');
  const [piece, setPiece] = useState<GeneratedPiece>(() =>
    buildPieceFromRack(initialSessionRef.current!.rack, initialSessionRef.current!.code),
  );
  const [code, setCode] = useState(() => initialSessionRef.current!.code);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>(() => loadSavedProjects());
  const [activeProjectId, setActiveProjectId] = useState<string | null>(() => loadSavedProjects()[0]?.id ?? null);
  const [justSaved, setJustSaved] = useState(false);
  const [isRecordingWav, setIsRecordingWav] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [justExportedWav, setJustExportedWav] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(() => !hasDismissedOnboarding());
  const [guideStepIndex, setGuideStepIndex] = useState(0);
  const [hasDraggedFluidInGuide, setHasDraggedFluidInGuide] = useState(false);

  const strudelRef = useRef<StrudelConsoleHandle>(null);
  const savedFeedbackTimerRef = useRef<number | null>(null);
  const exportFeedbackTimerRef = useRef<number | null>(null);

  const sanitizeFilename = (raw: string) =>
    raw
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

  const finalizeWavRecording = useCallback(() => {
    if (!isAudioRecording()) {
      setIsRecordingWav(false);
      setRecordingSeconds(0);
      return;
    }
    const result = stopAudioRecording();
    setIsRecordingWav(false);
    setRecordingSeconds(0);
    if (!result) return;

    const activeProject = savedProjects.find((p) => p.id === activeProjectId);
    const baseName = activeProject?.name ?? buildDefaultProjectName(technoStyle);
    downloadAudioBlob(result.blob, `${sanitizeFilename(baseName)}.wav`);

    setJustExportedWav(true);
    if (exportFeedbackTimerRef.current !== null) {
      window.clearTimeout(exportFeedbackTimerRef.current);
    }
    exportFeedbackTimerRef.current = window.setTimeout(() => {
      setJustExportedWav(false);
      exportFeedbackTimerRef.current = null;
    }, 2000);
  }, [activeProjectId, savedProjects, technoStyle]);

  const stopStrudel = useCallback(async () => {
    finalizeWavRecording();
    await strudelRef.current?.stop();
  }, [finalizeWavRecording]);
  const timeline = usePieceTimeline(piece.durationSeconds, piece.bpm, stopStrudel);

  useEffect(() => {
    setAudioBpm(piece.bpm);
  }, [piece.bpm]);

  useEffect(() => {
    setClubGlueEnabled(getSoundPack(soundPackId).enableClubGlue);
  }, [soundPackId]);

  useEffect(() => {
    saveLiveSessionSnapshot(rack, code);
  }, [rack, code]);

  useEffect(() => {
    if (!isRecordingWav) {
      setRecordingSeconds(0);
      return undefined;
    }
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setRecordingSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 500);
    return () => window.clearInterval(timer);
  }, [isRecordingWav]);

  useEffect(
    () => () => {
      if (savedFeedbackTimerRef.current !== null) {
        window.clearTimeout(savedFeedbackTimerRef.current);
      }
      if (exportFeedbackTimerRef.current !== null) {
        window.clearTimeout(exportFeedbackTimerRef.current);
      }
      if (isAudioRecording()) {
        stopAudioRecording();
      }
    },
    [],
  );

  const flashSavedFeedback = useCallback(() => {
    setJustSaved(true);
    if (savedFeedbackTimerRef.current !== null) {
      window.clearTimeout(savedFeedbackTimerRef.current);
    }
    savedFeedbackTimerRef.current = window.setTimeout(() => {
      setJustSaved(false);
      savedFeedbackTimerRef.current = null;
    }, 1600);
  }, []);

  const applyRackUpdate = useCallback(
    (updater: (current: ModularRackState) => ModularRackState) => {
      setRack((current) => {
        const nextRack = updater(current);
        const nextCode = compileRackToStrudel(nextRack);
        setCode(nextCode);
        setPiece(buildPieceFromRack(nextRack, nextCode));
        setAudioBpm(nextRack.bpm);
        setActiveProjectId(null);
        if (timeline.isPlaying) {
          void strudelRef.current?.evaluateCode(nextCode);
        }
        return nextRack;
      });
    },
    [timeline.isPlaying],
  );

  const handleTechnoStyleChange = (nextStyle: TechnoStyleId) => {
    setTechnoStyle(nextStyle);
    if (musicMode === 'generate') {
      const nextRack = createRackForStyle(nextStyle, `${Date.now()}-${Math.random().toString(16).slice(2)}`, soundPackId);
      const nextCode = compileRackToStrudel(nextRack);
      setRack(nextRack);
      setCode(nextCode);
      setPiece(buildPieceFromRack(nextRack, nextCode));
      setAudioBpm(nextRack.bpm);
      setActiveProjectId(null);
      if (timeline.isPlaying) {
        void strudelRef.current?.evaluateCode(nextCode);
      }
    }
  };

  const handleSoundPackChange = (nextPackId: SoundPackId) => {
    setSoundPackId(nextPackId);
    const targetStyle: TechnoStyleId = nextPackId === 'berlin-rave-140' ? 'berlin-rumble' : technoStyle;
    if (nextPackId === 'berlin-rave-140') {
      setTechnoStyle('berlin-rumble');
    }
    if (musicMode === 'generate') {
      const nextRack = createRackForStyle(targetStyle, `${Date.now()}-${Math.random().toString(16).slice(2)}`, nextPackId);
      const nextCode = compileRackToStrudel(nextRack);
      setRack(nextRack);
      setCode(nextCode);
      setPiece(buildPieceFromRack(nextRack, nextCode));
      setAudioBpm(nextRack.bpm);
      setActiveProjectId(null);
      if (timeline.isPlaying) {
        void strudelRef.current?.evaluateCode(nextCode);
      }
    }
  };

  const generate = async () => {
    await strudelRef.current?.stop();
    const seed = `${Date.now()}-${Math.random().toString(16).slice(2)}-${performance.now()}`;

    if (musicMode === 'generate') {
      const nextRack = createRackForStyle(technoStyle, seed, soundPackId);
      const nextCode = compileRackToStrudel(nextRack);
      setRack(nextRack);
      setPiece(buildPieceFromRack(nextRack, nextCode));
      setCode(nextCode);
      setAudioBpm(nextRack.bpm);
      setActiveProjectId(null);
      timeline.stop();
      return;
    }

    const selectedTemplate = TEMPLATES.find((template) => template.id === templateId) ?? TEMPLATES[0];
    const aiRewriteGenerator = new AIRewriteGenerator(
      ruleGenerator,
      createDirectModelRewriteClient({ apiKey: aiApiKey, endpoint: aiApiUrl, model: aiModel }),
    );
    const generator = musicMode === 'template' ? templateGenerator : aiRewriteGenerator;
    const nextPiece = await generator.generate({
      seed,
      bpm: musicMode === 'template' ? selectedTemplate.defaultBpm : STYLE_META[technoStyle].defaultBpm,
      visualMode,
      intensity: 0.78,
      style: technoStyle,
      templateId,
    });

    setPiece(nextPiece);
    setCode(nextPiece.strudelCode);
    setAudioBpm(nextPiece.bpm);
    setActiveProjectId(null);
    timeline.stop();
  };

  const handleSaveProject = useCallback(
    (customName?: string) => {
      setSavedProjects((current) => {
        const next = addSavedProject(current, {
          name: customName,
          style: technoStyle,
          musicMode,
          templateId,
          rack,
          code,
        });
        setActiveProjectId(next[0]?.id ?? null);
        return next;
      });
      flashSavedFeedback();
    },
    [code, flashSavedFeedback, musicMode, rack, technoStyle, templateId],
  );

  const handleLoadProject = useCallback(
    (project: SavedProject) => {
      setTechnoStyle(project.style);
      setSoundPackId(project.rack.packId ?? 'core');
      setMusicMode(project.musicMode);
      setTemplateId(project.templateId);
      setRack(project.rack);
      setCode(project.code);
      setPiece(buildPieceFromRack(project.rack, project.code));
      setAudioBpm(project.bpm);
      setActiveProjectId(project.id);
      if (timeline.isPlaying) {
        void strudelRef.current?.evaluateCode(project.code);
      }
    },
    [timeline.isPlaying],
  );

  const handleRenameProject = useCallback((id: string, nextName: string) => {
    setSavedProjects((current) => renameSavedProject(current, id, nextName));
  }, []);

  const handleDeleteProject = useCallback((id: string) => {
    setSavedProjects((current) => deleteSavedProject(current, id));
    setActiveProjectId((currentId) => (currentId === id ? null : currentId));
  }, []);

  const handlePlay = async () => {
    unlockMobileAudio();
    const canStartTimeline = (await strudelRef.current?.play()) ?? true;

    if (canStartTimeline) {
      unlockMobileAudio();
      timeline.play();
    }
  };

  const handleStop = async () => {
    finalizeWavRecording();
    await strudelRef.current?.stop();
    timeline.stop();
  };

  const handleToggleExportWav = async () => {
    if (isRecordingWav) {
      finalizeWavRecording();
      return;
    }
    unlockMobileAudio();
    startAudioRecording();
    setIsRecordingWav(true);
    setRecordingSeconds(0);
    if (!timeline.isPlaying) {
      const started = (await strudelRef.current?.play()) ?? true;
      if (started) {
        unlockMobileAudio();
        timeline.play();
      } else {
        stopAudioRecording();
        setIsRecordingWav(false);
      }
    }
  };

  const handleToggleMute = useCallback(
    (role: TrackRoleId) => applyRackUpdate((current) => toggleTrackMute(current, role)),
    [applyRackUpdate],
  );

  const handleToggleSolo = useCallback(
    (role: TrackRoleId) => applyRackUpdate((current) => toggleTrackSolo(current, role)),
    [applyRackUpdate],
  );

  const handleRerollTrack = useCallback(
    (role: TrackRoleId) => applyRackUpdate((current) => rerollSingleTrack(current, role)),
    [applyRackUpdate],
  );

  const handleCycleTrackStyle = useCallback(
    (role: TrackRoleId) => applyRackUpdate((current) => cycleTrackStyle(current, role)),
    [applyRackUpdate],
  );

  const handleToggleStep = useCallback(
    (role: TrackRoleId, stepIndex: number) => applyRackUpdate((current) => toggleTrackStep(current, role, stepIndex)),
    [applyRackUpdate],
  );

  const handleToggleSection = useCallback(
    (role: TrackRoleId, sectionId: SectionId) =>
      applyRackUpdate((current) => toggleTrackSection(current, role, sectionId)),
    [applyRackUpdate],
  );

  const handleCloseGuide = useCallback(() => {
    markOnboardingDismissed();
    setIsGuideOpen(false);
  }, []);

  const handleOpenGuide = useCallback(() => {
    setGuideStepIndex(0);
    setHasDraggedFluidInGuide(false);
    setIsGuideOpen(true);
  }, []);

  const activeGuideStepId = isGuideOpen ? ONBOARDING_STEPS[guideStepIndex]?.id : undefined;

  const handleFluidDragInteract = useCallback(() => {
    if (isGuideOpen && ONBOARDING_STEPS[guideStepIndex]?.id === 'xy-fluid') {
      setHasDraggedFluidInGuide(true);
    }
  }, [guideStepIndex, isGuideOpen]);

  return (
    <main className="app-shell" data-guide-step={activeGuideStepId}>
      <VisualStage
        mode={visualMode}
        snapshot={timeline.snapshot}
        snapshotRef={timeline.snapshotRef}
        visualHints={piece.visualHints}
        isPlaying={timeline.isPlaying}
        glassLayoutKey={`${musicMode}-${isConsoleOpen}-${drawerMode}-${savedProjects.length}`}
        onFluidDragInteract={handleFluidDragInteract}
      />
      <OnboardingGuide
        isOpen={isGuideOpen}
        stepIndex={guideStepIndex}
        hasDraggedFluid={hasDraggedFluidInGuide}
        onStepChange={setGuideStepIndex}
        onClose={handleCloseGuide}
      />
      <Controls
        visualMode={visualMode}
        musicMode={musicMode}
        technoStyle={technoStyle}
        soundPackId={soundPackId}
        templateId={templateId}
        aiApiUrl={aiApiUrl}
        aiApiKey={aiApiKey}
        aiModel={aiModel}
        sectionLabel={timeline.section.label}
        isPlaying={timeline.isPlaying}
        isConsoleOpen={isConsoleOpen}
        onVisualModeChange={setVisualMode}
        onMusicModeChange={setMusicMode}
        onTechnoStyleChange={handleTechnoStyleChange}
        onSoundPackChange={handleSoundPackChange}
        onTemplateChange={setTemplateId}
        onAiApiUrlChange={setAiApiUrl}
        onAiApiKeyChange={setAiApiKey}
        onAiModelChange={setAiModel}
        onGenerate={generate}
        onPlay={handlePlay}
        onStop={handleStop}
        onToggleConsole={() => setIsConsoleOpen((current) => !current)}
      />
      <StrudelConsole ref={strudelRef} code={code} onCodeChange={setCode} isOpen={isConsoleOpen} />
      <ModularRack
        rack={rack}
        currentStyle={technoStyle}
        isPlaying={timeline.isPlaying}
        activeSectionId={timeline.section.id}
        snapshotRef={timeline.snapshotRef}
        drawerMode={drawerMode}
        savedProjects={savedProjects}
        activeProjectId={activeProjectId}
        justSaved={justSaved}
        isRecordingWav={isRecordingWav}
        recordingSeconds={recordingSeconds}
        justExportedWav={justExportedWav}
        onDrawerModeChange={setDrawerMode}
        onQuickSave={() => handleSaveProject()}
        onToggleExportWav={handleToggleExportWav}
        onOpenGuide={handleOpenGuide}
        onSaveProject={handleSaveProject}
        onLoadProject={handleLoadProject}
        onRenameProject={handleRenameProject}
        onDeleteProject={handleDeleteProject}
        onToggleMute={handleToggleMute}
        onToggleSolo={handleToggleSolo}
        onRerollTrack={handleRerollTrack}
        onCycleTrackStyle={handleCycleTrackStyle}
        onToggleStep={handleToggleStep}
        onToggleSection={handleToggleSection}
      />
    </main>
  );
}
