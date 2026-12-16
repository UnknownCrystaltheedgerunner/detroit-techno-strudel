import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { Bookmark, Circle, Dices, Download, FolderOpen, Grid3x3, HelpCircle, Layers, SlidersHorizontal } from 'lucide-react';
import { sampleAudioBands } from '../audio/strudelAudioBridge';
import {
  SECTION_ORDER,
  STYLE_META,
  TRACK_ROLE_ORDER,
  getMotifScale,
  isTrackAudible,
  type ModularRackState,
  type SectionId,
  type TrackRoleId,
} from '../music/modularRack';
import { type SavedProject } from '../music/projectLibrary';
import type { TimelineSnapshot } from '../timeline/usePieceTimeline';
import type { TechnoStyleId } from '../types/music';
import { ProjectLibraryDrawer } from './ProjectLibraryDrawer';

export type RackDrawerMode = 'compact' | 'steps' | 'arrange' | 'library';

interface ModularRackProps {
  rack: ModularRackState;
  currentStyle: TechnoStyleId;
  isPlaying: boolean;
  activeSectionId: SectionId;
  snapshotRef: MutableRefObject<TimelineSnapshot>;
  drawerMode: RackDrawerMode;
  savedProjects: SavedProject[];
  activeProjectId: string | null;
  justSaved: boolean;
  isRecordingWav: boolean;
  recordingSeconds: number;
  justExportedWav: boolean;
  onDrawerModeChange: (mode: RackDrawerMode) => void;
  onQuickSave: () => void;
  onToggleExportWav: () => void;
  onOpenGuide: () => void;
  onSaveProject: (customName?: string) => void;
  onLoadProject: (project: SavedProject) => void;
  onRenameProject: (id: string, nextName: string) => void;
  onDeleteProject: (id: string) => void;
  onToggleMute: (role: TrackRoleId) => void;
  onToggleSolo: (role: TrackRoleId) => void;
  onRerollTrack: (role: TrackRoleId) => void;
  onCycleTrackStyle: (role: TrackRoleId) => void;
  onToggleStep: (role: TrackRoleId, stepIndex: number) => void;
  onToggleSection: (role: TrackRoleId, sectionId: SectionId) => void;
}

function getTrackBandLevel(role: TrackRoleId, sub: number, mid: number, high: number): number {
  switch (role) {
    case 'engine':
      return sub;
    case 'rumble':
      return sub * 0.88 + mid * 0.12;
    case 'pressure':
      return high;
    case 'fracture':
      return mid * 0.55 + high * 0.45;
    case 'motif':
      return mid;
    case 'stabs':
      return mid * 0.72 + high * 0.28;
  }
}

export function ModularRack({
  rack,
  currentStyle,
  isPlaying,
  activeSectionId,
  snapshotRef,
  drawerMode,
  savedProjects,
  activeProjectId,
  justSaved,
  isRecordingWav,
  recordingSeconds,
  justExportedWav,
  onDrawerModeChange,
  onQuickSave,
  onToggleExportWav,
  onOpenGuide,
  onSaveProject,
  onLoadProject,
  onRenameProject,
  onDeleteProject,
  onToggleMute,
  onToggleSolo,
  onRerollTrack,
  onCycleTrackStyle,
  onToggleStep,
  onToggleSection,
}: ModularRackProps) {
  const [selectedRole, setSelectedRole] = useState<TrackRoleId>('motif');
  const meterRefs = useRef<Partial<Record<TrackRoleId, HTMLSpanElement | null>>>({});
  const stepCellRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rackRef = useRef(rack);
  const drawerModeRef = useRef(drawerMode);
  const selectedRoleRef = useRef(selectedRole);

  rackRef.current = rack;
  drawerModeRef.current = drawerMode;
  selectedRoleRef.current = selectedRole;

  // Imperative 24fps meter & 16th-note playhead loop (zero React re-renders during playback!)
  useEffect(() => {
    if (!isPlaying) {
      TRACK_ROLE_ORDER.forEach((role) => {
        const el = meterRefs.current[role];
        if (el) el.style.transform = 'scaleX(0)';
      });
      stepCellRefs.current.forEach((cell) => {
        cell?.removeAttribute('data-playhead');
      });
      return undefined;
    }

    let rafId = 0;
    let lastTick = 0;
    let lastStep = -1;

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (now - lastTick >= 40) {
        lastTick = now;
        const snapshot = snapshotRef.current;
        const bands = sampleAudioBands();
        const currentRack = rackRef.current;
        const bpm = currentRack.bpm || 136;
        const totalSixteenths = Math.floor(snapshot.time * (bpm / 60) * 4);
        const currentStep = ((totalSixteenths % 16) + 16) % 16;

        TRACK_ROLE_ORDER.forEach((role) => {
          const el = meterRefs.current[role];
          if (!el) return;
          const track = currentRack.tracks[role];
          const audible = isTrackAudible(currentRack, role) && track.sections[snapshot.section.id];
          if (!audible) {
            el.style.transform = 'scaleX(0)';
            return;
          }
          const stepHit = (track.steps[currentStep] ?? 0) > 0 ? 0.35 : 0;
          const band = bands.active
            ? getTrackBandLevel(role, bands.sub, bands.mid, bands.high)
            : snapshot.energy * 0.55;
          const level = Math.min(1, Math.max(0.06, band * 0.85 + stepHit));
          el.style.transform = `scaleX(${level.toFixed(3)})`;
        });

        if (drawerModeRef.current === 'steps' && currentStep !== lastStep) {
          if (lastStep >= 0) {
            stepCellRefs.current[lastStep]?.removeAttribute('data-playhead');
          }
          stepCellRefs.current[currentStep]?.setAttribute('data-playhead', 'true');
          lastStep = currentStep;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      stepCellRefs.current.forEach((cell) => cell?.removeAttribute('data-playhead'));
    };
  }, [isPlaying, snapshotRef]);

  const selectedTrack = rack.tracks[selectedRole];
  const motifScale = getMotifScale(selectedTrack.style, rack.rootKey ?? 'c', rack.scaleMode);

  return (
    <section className="modular-rack" aria-label="Modular sound rack">
      <div className="rack-toolbar">
        <div className="rack-meta">
          <span className="rack-title">{rack.title}</span>
          <span className="rack-bpm">{rack.bpm} BPM</span>
          {rack.archetypeLabel ? <span className="rack-vibe-tag">{rack.archetypeLabel}</span> : null}
          {rack.packId === 'berlin-rave-140' ? <span className="rack-pack-tag">BERLIN 140+</span> : null}
          <span className="rack-xy-hint">DRAG FLUID FOR FILTER / DUB</span>
        </div>
        <div className="rack-tabs" role="tablist" aria-label="Rack views">
          <div className="export-wav-wrap">
            <button
              type="button"
              className={`export-wav-btn${isRecordingWav ? ' recording' : justExportedWav ? ' exported' : ''}`}
              aria-describedby="export-wav-tooltip"
              onClick={onToggleExportWav}
            >
              {isRecordingWav ? (
                <>
                  <Circle size={11} className="rec-dot-icon" aria-hidden="true" />
                  Save WAV ({String(Math.floor(recordingSeconds / 60)).padStart(2, '0')}:
                  {String(recordingSeconds % 60).padStart(2, '0')})
                </>
              ) : (
                <>
                  <Download size={13} aria-hidden="true" />
                  {justExportedWav ? 'WAV Saved' : 'Export WAV'}
                </>
              )}
            </button>
            <div id="export-wav-tooltip" role="tooltip" className="export-wav-tooltip">
              <strong>EXPORT STEREO WAV (44.1kHz)</strong>
              <p>
                <span>When Stopped:</span> Auto-plays from 0:00 and saves the full 45s track (click again anytime to
                save early).
              </p>
              <p>
                <span>While Playing:</span> Records your live session from right now (XY sweeps &amp; edits) until you
                click Save WAV or Stop.
              </p>
            </div>
          </div>
          <button
            type="button"
            className={`quick-save-btn${justSaved ? ' saved' : ''}`}
            onClick={onQuickSave}
            title="Save current project to Library (Style + DateCode)"
          >
            <Bookmark size={13} aria-hidden="true" />
            {justSaved ? 'Saved' : 'Favorite'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={drawerMode === 'library'}
            className={drawerMode === 'library' ? 'active' : ''}
            onClick={() => onDrawerModeChange(drawerMode === 'library' ? 'compact' : 'library')}
          >
            <FolderOpen size={13} aria-hidden="true" />
            Library ({savedProjects.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={drawerMode === 'compact'}
            className={drawerMode === 'compact' ? 'active' : ''}
            onClick={() => onDrawerModeChange('compact')}
          >
            <SlidersHorizontal size={13} aria-hidden="true" />
            Rack
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={drawerMode === 'steps'}
            className={drawerMode === 'steps' ? 'active' : ''}
            onClick={() => onDrawerModeChange(drawerMode === 'steps' ? 'compact' : 'steps')}
          >
            <Grid3x3 size={13} aria-hidden="true" />
            16-Step
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={drawerMode === 'arrange'}
            className={drawerMode === 'arrange' ? 'active' : ''}
            onClick={() => onDrawerModeChange(drawerMode === 'arrange' ? 'compact' : 'arrange')}
          >
            <Layers size={13} aria-hidden="true" />
            Arrange
          </button>
          <button
            type="button"
            className="guide-trigger-btn"
            title="Quick Start Guide"
            aria-label="Quick Start Guide"
            onClick={onOpenGuide}
          >
            <HelpCircle size={13} aria-hidden="true" />
            Guide
          </button>
        </div>
      </div>

      {drawerMode === 'library' ? (
        <ProjectLibraryDrawer
          projects={savedProjects}
          activeProjectId={activeProjectId}
          currentStyle={currentStyle}
          onSaveProject={onSaveProject}
          onLoadProject={onLoadProject}
          onRenameProject={onRenameProject}
          onDeleteProject={onDeleteProject}
        />
      ) : null}

      {drawerMode === 'steps' ? (
        <div className="rack-drawer step-drawer" aria-label="16-step pattern editor">
          <div className="drawer-header">
            <div className="drawer-title-group">
              <strong>{selectedTrack.label}</strong>
              <span>{selectedTrack.roleHint}</span>
              <span className="drawer-style-tag">{STYLE_META[selectedTrack.style].label}</span>
            </div>
            <span className="drawer-hint">
              {selectedTrack.id === 'motif'
                ? 'Click steps to cycle safe scale notes'
                : 'Click steps: Off · Main · Accent'}
            </span>
          </div>
          <div className="step-grid" role="group" aria-label={`${selectedTrack.label} 16 steps`}>
            {selectedTrack.steps.map((value, index) => {
              const isBeatStart = index % 4 === 0;
              const isMotif = selectedTrack.id === 'motif';
              const heightPct = isMotif && value > 0 ? Math.round((value / 8) * 100) : value >= 2 ? 100 : value === 1 ? 62 : 0;
              const noteLabel = isMotif && value > 0 ? motifScale[value]?.toUpperCase() : value >= 2 ? 'ACC' : value === 1 ? 'HIT' : '';

              return (
                <button
                  key={index}
                  ref={(el) => {
                    stepCellRefs.current[index] = el;
                  }}
                  type="button"
                  className={`step-cell${value > 0 ? ' on' : ''}${value >= 2 && !isMotif ? ' accent' : ''}${isBeatStart ? ' beat' : ''}`}
                  aria-label={`${selectedTrack.label} step ${index + 1}${noteLabel ? ` ${noteLabel}` : ' off'}`}
                  aria-pressed={value > 0}
                  onClick={() => onToggleStep(selectedTrack.id, index)}
                >
                  <span className="step-index">{index + 1}</span>
                  <span className="step-bar-wrap">
                    <span className="step-bar-fill" style={{ height: `${heightPct}%` }} />
                  </span>
                  <span className="step-note">{noteLabel || '·'}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {drawerMode === 'arrange' ? (
        <div className="rack-drawer arrange-drawer" aria-label="Arrangement section matrix">
          <div className="arrange-grid">
            <div className="arrange-corner">TRACK / SECTION</div>
            {SECTION_ORDER.map((section) => (
              <div
                key={section.id}
                className={`arrange-col-header${activeSectionId === section.id ? ' current' : ''}`}
              >
                <span>{section.label}</span>
                <small>{section.bars}b</small>
              </div>
            ))}

            {TRACK_ROLE_ORDER.map((role) => {
              const track = rack.tracks[role];
              return (
                <div key={role} className="arrange-row-contents">
                  <button
                    type="button"
                    className={`arrange-row-label${selectedRole === role ? ' selected' : ''}`}
                    onClick={() => {
                      setSelectedRole(role);
                      onDrawerModeChange('steps');
                    }}
                  >
                    <span>{track.label}</span>
                    <small>{STYLE_META[track.style].short}</small>
                  </button>
                  {SECTION_ORDER.map((section) => {
                    const enabled = track.sections[section.id];
                    return (
                      <button
                        key={section.id}
                        type="button"
                        className={`arrange-cell${enabled ? ' on' : ''}${activeSectionId === section.id ? ' current' : ''}`}
                        aria-label={`${track.label} in ${section.label}`}
                        aria-pressed={enabled}
                        onClick={() => onToggleSection(role, section.id)}
                      >
                        {enabled ? 'ON' : '—'}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="track-strip">
        {TRACK_ROLE_ORDER.map((role) => {
          const track = rack.tracks[role];
          const audible = isTrackAudible(rack, role);
          const isSelected = selectedRole === role;

          return (
            <div
              key={role}
              className={`track-card${isSelected ? ' selected' : ''}${!audible ? ' muted' : ''}`}
            >
              <button
                type="button"
                className="track-select-area"
                onClick={() => {
                  setSelectedRole(role);
                  if (drawerMode === 'compact') {
                    onDrawerModeChange('steps');
                  }
                }}
              >
                <div className="track-head">
                  <strong>{track.label}</strong>
                  <span>{track.roleHint}</span>
                </div>
                <div className="track-sparkline" aria-hidden="true">
                  {track.steps.map((val, idx) => (
                    <span
                      key={idx}
                      className={`spark-dot${val > 0 ? ' on' : ''}${val >= 2 ? ' hi' : ''}`}
                    />
                  ))}
                </div>
                <div className="track-meter-rail" aria-hidden="true">
                  <span
                    ref={(el) => {
                      meterRefs.current[role] = el;
                    }}
                    className="track-meter-fill"
                  />
                </div>
              </button>

              <div className="track-actions">
                <button
                  type="button"
                  className="track-style-btn"
                  title={`Switch ${track.label} style (${STYLE_META[track.style].label})`}
                  aria-label={`${track.label} style ${STYLE_META[track.style].short}`}
                  onClick={() => onCycleTrackStyle(role)}
                >
                  {STYLE_META[track.style].short}
                </button>
                <button
                  type="button"
                  className={track.muted ? 'active-mute' : ''}
                  title={`Mute ${track.label}`}
                  aria-label={`Mute ${track.label}`}
                  aria-pressed={track.muted}
                  onClick={() => onToggleMute(role)}
                >
                  M
                </button>
                <button
                  type="button"
                  className={track.solo ? 'active-solo' : ''}
                  title={`Solo ${track.label}`}
                  aria-label={`Solo ${track.label}`}
                  aria-pressed={track.solo}
                  onClick={() => onToggleSolo(role)}
                >
                  S
                </button>
                <button
                  type="button"
                  title={`Re-roll ${track.label} pattern`}
                  aria-label={`Re-roll ${track.label}`}
                  onClick={() => onRerollTrack(role)}
                >
                  <Dices size={12} aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
