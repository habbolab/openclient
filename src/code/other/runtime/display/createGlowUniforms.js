function createGlowUniforms(glow, normalize) {
  return new UniformGroupExport({
    uColor: {
      value: new Float32Array([
        ((glow.color >>> 16) & 255) / 255,
        ((glow.color >>> 8) & 255) / 255,
        (glow.color & 255) / 255,
        Math.max(0, Math.min(1, glow.alpha)),
      ]),
      type: "vec4<f32>",
    },
    uGlow: {
      value: new Float32Array([
        Math.max(0, Math.min(255, glow.strength)),
        glow.inner ? 1 : 0,
        glow.knockout ? 1 : 0,
        1,
      ]),
      type: "vec4<f32>",
    },
    uNormalize: { value: normalize ? 1 : 0, type: "f32" },
  });
}
__name(createGlowUniforms, "createGlowUniforms");
