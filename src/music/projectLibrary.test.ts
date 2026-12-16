import { beforeEach, describe, expect, it } from 'vitest';
import { compileRackToStrudel, createRackForStyle } from './modularRack';
import {
  addSavedProject,
  buildDefaultProjectName,
  deleteSavedProject,
  formatProjectDateCode,
  loadSavedProjects,
  renameSavedProject,
} from './projectLibrary';

describe('projectLibrary', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('formats default project names using selected style and date code', () => {
    const date = new Date(2026, 11, 16, 1, 5);
    expect(formatProjectDateCode(date)).toBe('20261216-0105');
    expect(buildDefaultProjectName('berlin-rumble', date)).toBe('Berlin Hard Techno · 20261216-0105');
  });

  it('saves, loads, renames, and deletes favorite projects cleanly', () => {
    const rack = createRackForStyle('detroit-acid', 'fav-seed');
    const code = compileRackToStrudel(rack);
    const date = new Date(2026, 11, 16, 1, 8);

    const saved = addSavedProject([], {
      style: 'detroit-acid',
      musicMode: 'generate',
      templateId: 'detroit-acid-909',
      rack,
      code,
      date,
    });

    expect(saved).toHaveLength(1);
    expect(saved[0].name).toBe('Detroit 909 / Acid 303 · 20261216-0108');
    expect(loadSavedProjects()).toHaveLength(1);

    const renamed = renameSavedProject(saved, saved[0].id, 'My Late Night 303');
    expect(renamed[0].name).toBe('My Late Night 303');
    expect(loadSavedProjects()[0].name).toBe('My Late Night 303');

    const afterDelete = deleteSavedProject(renamed, saved[0].id);
    expect(afterDelete).toHaveLength(0);
    expect(loadSavedProjects()).toHaveLength(0);
  });
});
