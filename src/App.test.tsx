import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

vi.mock('@strudel/repl', () => ({}));

vi.mock('three', () => {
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
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('generates code and switches visual modes', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Generate' }));
    expect((screen.getByLabelText('Strudel code') as HTMLTextAreaElement).value).toContain('arrangement: 45s');

    await user.selectOptions(screen.getByLabelText('Visual mode'), 'signal-organism');
    expect(screen.getByLabelText('Signal Organism visual stage')).toBeInTheDocument();
  });
});
