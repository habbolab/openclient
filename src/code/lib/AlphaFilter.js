var AlphaFilter = class AlphaFilter extends FilterExport {
  static {
    __name(this, "_AlphaFilter");
  }
  constructor(e) {
    e = { ...AlphaFilter.defaultOptions, ...e };
    let t = GpuProgram.from({
      vertex: { source: alphaWgsl, entryPoint: "mainVertex" },
      fragment: { source: alphaWgsl, entryPoint: "mainFragment" },
    });
    let r = GlProgramExport.from({ vertex: defaultFilterVertex, fragment: alphaFragment, name: "alpha-filter" });
    let { alpha: a, ...s } = e;
    let uniformGroupExport = new UniformGroupExport({ uAlpha: { value: a, type: "f32" } });
    super({ ...s, gpuProgram: t, glProgram: r, resources: { alphaUniforms: uniformGroupExport } });
  }
  get alpha() {
    return this.resources.alphaUniforms.uniforms.uAlpha;
  }
  set alpha(e) {
    this.resources.alphaUniforms.uniforms.uAlpha = e;
  }
};
AlphaFilter.defaultOptions = { alpha: 1 };
