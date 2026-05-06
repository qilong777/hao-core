import { GL, GLType } from '@/index';
import { describe, expect, it } from 'vitest';

describe('math', () => {
  it('should create default GL instance', () => {
    const gl = new GL();
    expect(gl).toBeTruthy();
    gl.setGLType(GLType.ThreejsGPU);
  });
});
