import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LavaRoom } from './LavaRoom';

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
    dispose() {}
    render() {}
    setPixelRatio() {}
    setSize() {}
  }

  class Scene {
    add() {}
  }

  class OrthographicCamera {}

  class ShaderMaterial {
    dispose() {}
  }

  class PlaneGeometry {
    dispose() {}
  }

  class Mesh {
    constructor(
      public geometry: PlaneGeometry,
      public material: ShaderMaterial,
    ) {}
  }

  return {
    Color,
    Vector2,
    Mesh,
    OrthographicCamera,
    PlaneGeometry,
    Scene,
    ShaderMaterial,
    WebGLRenderer,
  };
});

describe('LavaRoom', () => {
  beforeEach(() => {
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders a pure visual cylindrical lava lamp with the default thermal color pair', () => {
    render(<LavaRoom />);

    expect(screen.getByRole('heading', { name: 'Lava Room' })).toBeInTheDocument();
    expect(screen.getByLabelText('Cylindrical lava lamp visual stage')).toBeInTheDocument();
    expect(screen.getByLabelText('Color pair')).toHaveDisplayValue('Thermal current');
    expect(screen.queryByRole('button', { name: 'Generate' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Strudel code')).not.toBeInTheDocument();
  });

  it('updates speed, viscosity, and glow controls', async () => {
    render(<LavaRoom />);

    const speed = screen.getByLabelText('Speed');
    const viscosity = screen.getByLabelText('Viscosity');
    const glow = screen.getByLabelText('Glow');

    fireEvent.change(speed, { target: { value: '1.4' } });
    fireEvent.change(viscosity, { target: { value: '0.7' } });
    fireEvent.change(glow, { target: { value: '1.6' } });

    expect(speed).toHaveValue(1.4);
    expect(viscosity).toHaveValue(0.7);
    expect(glow).toHaveValue(1.6);
  });

  it('randomizes values inside their valid ranges', async () => {
    const user = userEvent.setup();

    render(<LavaRoom />);
    await user.click(screen.getByRole('button', { name: 'Randomize' }));

    const speed = Number((screen.getByLabelText('Speed') as HTMLInputElement).value);
    const viscosity = Number((screen.getByLabelText('Viscosity') as HTMLInputElement).value);
    const glow = Number((screen.getByLabelText('Glow') as HTMLInputElement).value);

    expect(speed).toBeGreaterThanOrEqual(0.35);
    expect(speed).toBeLessThanOrEqual(1.8);
    expect(viscosity).toBeGreaterThanOrEqual(0.2);
    expect(viscosity).toBeLessThanOrEqual(1);
    expect(glow).toBeGreaterThanOrEqual(0.5);
    expect(glow).toBeLessThanOrEqual(2);
  });

  it('pauses and resumes the lamp', async () => {
    const user = userEvent.setup();

    render(<LavaRoom />);

    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Resume' }));
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
  });
});
