import {
  STYLE_META,
  TRACK_ROLE_ORDER,
  compileRackToStrudel,
  type ModularRackState,
} from './modularRack';
import type { MusicMode, TechnoStyleId } from '../types/music';

export const PROJECT_LIBRARY_STORAGE_KEY = 'detroit-strudel:project-library:v1';
export const LIVE_CODE_BUFFER_KEY = 'detroit-strudel:live-code-buf';
export const LIVE_SESSION_STORAGE_KEY = 'detroit-strudel:last-live-session';
const LIVE_CAPTURE_FLAG_KEY = 'detroit-strudel:live-capture-20261216-v1';

export interface SavedProject {
  id: string;
  name: string;
  createdAt: string;
  style: TechnoStyleId;
  musicMode: MusicMode;
  templateId: string;
  bpm: number;
  rack: ModularRackState;
  code: string;
}

export interface SaveProjectInput {
  name?: string;
  style: TechnoStyleId;
  musicMode: MusicMode;
  templateId: string;
  rack: ModularRackState;
  code: string;
  date?: Date;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatProjectDateCode(date = new Date()): string {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  return `${year}${month}${day}-${hours}${minutes}`;
}

export function buildDefaultProjectName(style: TechnoStyleId, date = new Date()): string {
  return `${STYLE_META[style].label} · ${formatProjectDateCode(date)}`;
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

function cloneRack(rack: ModularRackState): ModularRackState {
  const clonedTracks = {} as ModularRackState['tracks'];
  TRACK_ROLE_ORDER.forEach((role) => {
    const track = rack.tracks[role];
    clonedTracks[role] = {
      ...track,
      steps: [...track.steps],
      sections: { ...track.sections },
    };
  });
  return {
    ...rack,
    tracks: clonedTracks,
  };
}

export function loadSavedProjects(): SavedProject[] {
  const storage = getStorage();
  if (!storage) return [];

  try {
    const raw = storage.getItem(PROJECT_LIBRARY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedProject =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as SavedProject).id === 'string' &&
        typeof (item as SavedProject).name === 'string' &&
        typeof (item as SavedProject).code === 'string' &&
        Boolean((item as SavedProject).rack),
    );
  } catch {
    return [];
  }
}

export function persistSavedProjects(projects: SavedProject[]): void {
  const storage = getStorage();
  if (!storage) return;

  try {
    storage.setItem(PROJECT_LIBRARY_STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // Ignore quota or storage restriction errors cleanly
  }
}

export function createSavedProject(input: SaveProjectInput): SavedProject {
  const now = input.date ?? new Date();
  const trimmedName = input.name?.trim();
  const name = trimmedName && trimmedName.length > 0 ? trimmedName : buildDefaultProjectName(input.style, now);

  return {
    id: `proj-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    createdAt: now.toISOString(),
    style: input.style,
    musicMode: input.musicMode,
    templateId: input.templateId,
    bpm: input.rack.bpm,
    rack: cloneRack(input.rack),
    code: input.code,
  };
}

export function addSavedProject(projects: SavedProject[], input: SaveProjectInput): SavedProject[] {
  const next = [createSavedProject(input), ...projects];
  persistSavedProjects(next);
  return next;
}

export function renameSavedProject(projects: SavedProject[], id: string, nextName: string): SavedProject[] {
  const trimmed = nextName.trim();
  if (!trimmed) return projects;
  const next = projects.map((project) => (project.id === id ? { ...project, name: trimmed } : project));
  persistSavedProjects(next);
  return next;
}

export function deleteSavedProject(projects: SavedProject[], id: string): SavedProject[] {
  const next = projects.filter((project) => project.id !== id);
  persistSavedProjects(next);
  return next;
}

export function bufferLiveCode(code: string): void {
  const storage = getStorage();
  if (!storage || !code) return;
  try {
    storage.setItem(LIVE_CODE_BUFFER_KEY, code);
  } catch {
    // Ignore storage errors
  }
}

export function saveLiveSessionSnapshot(rack: ModularRackState, code: string): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(
      LIVE_SESSION_STORAGE_KEY,
      JSON.stringify({
        rack: cloneRack(rack),
        code,
      }),
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadLiveSessionSnapshot(): { rack: ModularRackState; code: string } | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(LIVE_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { rack?: ModularRackState; code?: string };
    if (!parsed?.rack || typeof parsed.code !== 'string') return null;
    return { rack: parsed.rack, code: parsed.code };
  } catch {
    return null;
  }
}

export function captureLiveSessionOnce(rack: ModularRackState, explicitCode?: string): SavedProject[] {
  const storage = getStorage();
  const existing = loadSavedProjects();
  if (!storage) return existing;

  const bufferedCode = explicitCode || storage.getItem(LIVE_CODE_BUFFER_KEY) || compileRackToStrudel(rack);
  saveLiveSessionSnapshot(rack, bufferedCode);

  if (storage.getItem(LIVE_CAPTURE_FLAG_KEY)) {
    return existing;
  }

  try {
    storage.setItem(LIVE_CAPTURE_FLAG_KEY, '1');
  } catch {
    // Ignore
  }

  return addSavedProject(existing, {
    style: rack.baseStyle,
    musicMode: 'generate',
    templateId: 'detroit-acid-909',
    rack,
    code: bufferedCode,
  });
}
