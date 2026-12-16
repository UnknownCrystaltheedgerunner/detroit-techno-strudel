import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { ProductRoot } from './ProductRoot';

vi.mock('@strudel/repl', () => ({}));

vi.mock('three', () => {
  class Color {
    constructor(public value: string) {}

    set(value: string) {
      this.value = value;
    }
  }

  class Vector2 {
    constructor(
      public x: number,
      public y: number,
    ) {}

    copy(vector: Vector2) {
      this.x = vector.x;
      this.y = vector.y;
      return this;
    }
  }

  class WebGLRenderer {
    domElement = document.createElement('canvas');

    setPixelRatio() {}
    setSize() {}
    render() {}
    dispose() {}
  }

  class Scene {
    add() {}
  }

  class OrthographicCamera {}

  class PlaneGeometry {
    dispose() {}
  }

  class ShaderMaterial {
    dispose() {}
  }

  class Mesh {}

  return {
    Color,
    Vector2,
    WebGLRenderer,
    Scene,
    OrthographicCamera,
    PlaneGeometry,
    ShaderMaterial,
    Mesh,
  };
});

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
  });

  afterEach(() => {
    window.history.replaceState({}, '', '/');
    vi.restoreAllMocks();
  });

  it('generates code and keeps the Thermal Fluid visual mode', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Generate' }));
    expect((screen.getByLabelText('Strudel code') as HTMLTextAreaElement).value).toContain('arrangement: 45s');
    expect(screen.getByLabelText('Thermal Fluid visual stage')).toBeInTheDocument();
    expect(screen.getByLabelText('Visual mode')).toHaveDisplayValue('Thermal Fluid');
    expect(
      Array.from((screen.getByLabelText('Visual mode') as HTMLSelectElement).options).map((option) => option.value),
    ).toEqual(['thermal-fluid']);
  });

  it('offers AI rewrite mode with local fallback generation', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.selectOptions(screen.getByLabelText('Music mode'), 'ai');
    await user.click(screen.getByRole('button', { name: 'Generate' }));

    expect((screen.getByLabelText('Strudel code') as HTMLTextAreaElement).value).toContain(
      "samples('/samples/techno-kit/strudel.json')",
    );
  });

  it('lets the user enter direct model API settings on the page', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.selectOptions(screen.getByLabelText('Music mode'), 'ai');
    const apiUrlInput = screen.getByLabelText('Model API URL');
    const apiKeyInput = screen.getByLabelText('API key');
    const modelInput = screen.getByLabelText('Model');

    await user.type(apiUrlInput, 'https://example.com/v1/chat/completions');
    await user.type(apiKeyInput, 'sk-user-key');
    await user.type(modelInput, 'user-model');

    expect(apiUrlInput).toHaveValue('https://example.com/v1/chat/completions');
    expect(apiKeyInput).toHaveValue('sk-user-key');
    expect(modelInput).toHaveValue('user-model');
  });

  it('coordinates Strudel playback with the visual timeline', async () => {
    const user = userEvent.setup();

    render(<App />);

    const play = vi.fn();
    const stop = vi.fn();
    const editorElement = document.querySelector('strudel-editor') as HTMLElement & {
      editor?: { play: () => void; stop: () => void };
    };
    editorElement.editor = { play, stop };

    await user.click(screen.getByRole('button', { name: 'Play' }));
    expect(play).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Stop' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Stop' }));
    expect(stop).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });

  it('stops Strudel playback and resets controls when generating while playing', async () => {
    const user = userEvent.setup();

    render(<App />);

    const play = vi.fn();
    const stop = vi.fn();
    const editorElement = document.querySelector('strudel-editor') as HTMLElement & {
      editor?: { play: () => void; stop: () => void };
    };
    editorElement.editor = { play, stop };

    await user.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByRole('button', { name: 'Stop' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Generate' }));

    expect(stop).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });

  it('does not start the visual timeline when Strudel play rejects', async () => {
    const user = userEvent.setup();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    render(<App />);

    const editorElement = document.querySelector('strudel-editor') as HTMLElement & {
      editor?: { play: () => Promise<void> };
    };
    editorElement.editor = { play: vi.fn().mockRejectedValue(new Error('play failed')) };

    await user.click(screen.getByRole('button', { name: 'Play' }));

    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
    warn.mockRestore();
  });

  it('toggles the Strudel console from the Code control', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    const toggle = screen.getByRole('button', { name: 'Code' });
    const consolePanel = container.querySelector('.strudel-console');

    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(consolePanel).not.toHaveClass('open');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(consolePanel).toHaveClass('open');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(consolePanel).not.toHaveClass('open');
  });

  it('renders Lava Room for the lava-room product URL', () => {
    window.history.replaceState({}, '', '/?product=lava-room');

    render(<ProductRoot />);

    expect(screen.getByRole('heading', { name: 'Lava Room' })).toBeInTheDocument();
    expect(screen.getByLabelText('Cylindrical lava lamp visual stage')).toBeInTheDocument();
    expect(screen.queryByLabelText('Strudel code')).not.toBeInTheDocument();
  });

  it('shows the English 4-step onboarding guide, detects real fluid drag on Step 3, and provides Export WAV mode tooltip', async () => {
    const user = userEvent.setup();

    render(<App />);

    expect(screen.getByRole('dialog', { name: 'Quick start guide' })).toBeInTheDocument();
    expect(screen.getByText(/01 \/ 04/)).toBeInTheDocument();

    // Verify Export WAV hover tooltip describes both stopped and playing modes
    const exportTooltip = screen.getByRole('tooltip', { hidden: true });
    expect(exportTooltip).toHaveTextContent('When Stopped:');
    expect(exportTooltip).toHaveTextContent('While Playing:');

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/02 \/ 04/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/03 \/ 04/)).toBeInTheDocument();
    expect(screen.getByText(/Try it now: press and drag anywhere on the open fluid below/)).toBeInTheDocument();

    // Real drag on the Thermal Fluid canvas completes Step 3's interactive check
    const stage = screen.getByLabelText('Thermal Fluid visual stage');
    fireEvent.pointerDown(stage, { button: 0, pointerId: 1, clientX: 200, clientY: 200 });
    fireEvent.pointerMove(stage, { pointerId: 1, clientX: 340, clientY: 160 });
    fireEvent.pointerUp(stage, { pointerId: 1 });
    expect(screen.getByText(/Fluid modulation detected/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/04 \/ 04/)).toBeInTheDocument();
    expect(screen.getByText(/Export WAV \(When Stopped\)/)).toBeInTheDocument();
    expect(screen.getByText(/Export WAV \(While Playing\)/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Start Playing' }));
    expect(screen.queryByRole('dialog', { name: 'Quick start guide' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Quick Start Guide' }));
    expect(screen.getByRole('dialog', { name: 'Quick start guide' })).toBeInTheDocument();
  });
});
