function createGlowUniforms(i, e) {
  return new UniformGroupExport({
    uColor: {
      value: new Float32Array([
        ((i.color >>> 16) & 255) / 255,
        ((i.color >>> 8) & 255) / 255,
        (i.color & 255) / 255,
        Math.max(0, Math.min(1, i.alpha)),
      ]),
      type: "vec4<f32>",
    },
    uGlow: {
      value: new Float32Array([Math.max(0, Math.min(255, i.strength)), i.inner ? 1 : 0, i.knockout ? 1 : 0, 1]),
      type: "vec4<f32>",
    },
    uNormalize: { value: e ? 1 : 0, type: "f32" },
  });
}
__name(createGlowUniforms, "createGlowUniforms");
