import { useEffect, useState, type FormEvent } from 'react';
import { Check, Pencil, Play, Plus, Trash2, X } from 'lucide-react';
import { STYLE_META, TRACK_ROLE_ORDER } from '../music/modularRack';
import { buildDefaultProjectName, type SavedProject } from '../music/projectLibrary';
import type { TechnoStyleId } from '../types/music';

interface ProjectLibraryDrawerProps {
  projects: SavedProject[];
  activeProjectId: string | null;
  currentStyle: TechnoStyleId;
  onSaveProject: (customName?: string) => void;
  onLoadProject: (project: SavedProject) => void;
  onRenameProject: (id: string, nextName: string) => void;
  onDeleteProject: (id: string) => void;
}

function summarizeMix(project: SavedProject): string {
  const uniqueStyles = new Set(TRACK_ROLE_ORDER.map((role) => project.rack.tracks[role].style));
  if (uniqueStyles.size <= 1) {
    return STYLE_META[project.style].label;
  }
  return TRACK_ROLE_ORDER.map((role) => `${role.slice(0, 3).toUpperCase()}:${STYLE_META[project.rack.tracks[role].style].short}`).join(' · ');
}

export function ProjectLibraryDrawer({
  projects,
  activeProjectId,
  currentStyle,
  onSaveProject,
  onLoadProject,
  onRenameProject,
  onDeleteProject,
}: ProjectLibraryDrawerProps) {
  const [draftName, setDraftName] = useState(() => buildDefaultProjectName(currentStyle));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  useEffect(() => {
    setDraftName(buildDefaultProjectName(currentStyle));
  }, [currentStyle, projects.length]);

  const handleCreateSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSaveProject(draftName);
    setDraftName(buildDefaultProjectName(currentStyle));
  };

  const startRename = (project: SavedProject) => {
    setEditingId(project.id);
    setEditingName(project.name);
  };

  const commitRename = (id: string) => {
    if (editingName.trim()) {
      onRenameProject(id, editingName);
    }
    setEditingId(null);
    setEditingName('');
  };

  const cancelRename = () => {
    setEditingId(null);
    setEditingName('');
  };

  return (
    <div className="rack-drawer library-drawer" aria-label="Saved project library">
      <form className="library-save-form" onSubmit={handleCreateSubmit}>
        <input
          type="text"
          aria-label="Favorite project name"
          value={draftName}
          placeholder={buildDefaultProjectName(currentStyle)}
          onChange={(event) => setDraftName(event.target.value)}
        />
        <button type="submit" className="library-save-btn">
          <Plus size={13} aria-hidden="true" />
          Save Current
        </button>
      </form>

      {projects.length === 0 ? (
        <div className="library-empty">No saved projects yet. Click Save Current or ★ Save to bookmark this sketch.</div>
      ) : (
        <div className="library-list" role="list">
          {projects.map((project) => {
            const isEditing = editingId === project.id;
            const isActive = activeProjectId === project.id;

            return (
              <div
                key={project.id}
                role="listitem"
                className={`library-item${isActive ? ' active' : ''}`}
              >
                <div className="library-item-main">
                  {isEditing ? (
                    <div className="library-rename-row">
                      <input
                        type="text"
                        aria-label={`Rename ${project.name}`}
                        value={editingName}
                        autoFocus
                        onChange={(event) => setEditingName(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault();
                            commitRename(project.id);
                          } else if (event.key === 'Escape') {
                            cancelRename();
                          }
                        }}
                      />
                      <button
                        type="button"
                        aria-label="Confirm rename"
                        onClick={() => commitRename(project.id)}
                      >
                        <Check size={12} aria-hidden="true" />
                      </button>
                      <button type="button" aria-label="Cancel rename" onClick={cancelRename}>
                        <X size={12} aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <strong
                      className="library-item-name"
                      title="Double-click to rename"
                      onDoubleClick={() => startRename(project)}
                    >
                      {project.name}
                    </strong>
                  )}

                  <div className="library-item-meta">
                    <span className="library-style-pill">{STYLE_META[project.style].short}</span>
                    <span>{project.bpm} BPM</span>
                    <span className="library-mix-summary">{summarizeMix(project)}</span>
                  </div>
                </div>

                <div className="library-item-actions">
                  <button
                    type="button"
                    className="library-load-btn"
                    aria-label={`Load ${project.name}`}
                    onClick={() => onLoadProject(project)}
                  >
                    <Play size={11} aria-hidden="true" />
                    Load
                  </button>
                  <button
                    type="button"
                    title="Rename project"
                    aria-label={`Edit name for ${project.name}`}
                    onClick={() => startRename(project)}
                  >
                    <Pencil size={12} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="library-delete-btn"
                    title="Delete project"
                    aria-label={`Delete ${project.name}`}
                    onClick={() => onDeleteProject(project.id)}
                  >
                    <Trash2 size={12} aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
