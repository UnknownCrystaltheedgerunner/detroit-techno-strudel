import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { VisualStage } from './VisualStage';

vi.mock('three', () => {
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
    Mesh,
    OrthographicCamera,
    PlaneGeometry,
    Scene,
    ShaderMaterial,
    WebGLRenderer,
  };
});

describe('VisualStage', () => {
  it('renders a labeled canvas host for the selected mode', () => {
    render(
      <VisualStage
        mode="thermal-fluid"
        snapshot={{
          time: 12,
          duration: 45,
          progress: 12 / 45,
          beatPhase: 0.3,
          energy: 0.58,
          section: { id: 'groove', label: 'Groove', start: 8, end: 18, energy: 0.58 },
        }}
        visualHints={[{ at: 12, type: 'heat-bloom', strength: 0.8 }]}
      />,
    );

    expect(screen.getByLabelText('Thermal Fluid visual stage')).toBeInTheDocument();
  });
});
