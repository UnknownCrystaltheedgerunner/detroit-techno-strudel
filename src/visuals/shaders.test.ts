import { describe, expect, it } from 'vitest';
import { fragmentShaders } from './shaders';

describe('thermal fluid shader', () => {
  it('does not use angular shock waves that create a rotating star artifact', () => {
    expect(fragmentShaders['thermal-fluid']).not.toContain('atan(');
    expect(fragmentShaders['thermal-fluid']).not.toContain('shock');
  });
});
