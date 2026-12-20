var AlphaFilter = class AlphaFilter extends FilterExport {
  static {
    __name(this, "_AlphaFilter");
  }
  constructor(options) {
    options = { ...AlphaFilter.defaultOptions, ...options };
    let gpuProgram = GpuProgram.from({
      vertex: { source: alphaWgsl, entryPoint: "mainVertex" },
      fragment: { source: alphaWgsl, entryPoint: "mainFragment" },
    });
    let glProgram = GlProgramExport.from({
      vertex: defaultFilterVertex,
      fragment: alphaFragment,
      name: "alpha-filter",
    });
    let { alpha, ...rest } = options;
    let uniformGroupExport = new UniformGroupExport({ uAlpha: { value: alpha, type: "f32" } });
    super({ ...rest, gpuProgram, glProgram, resources: { alphaUniforms: uniformGroupExport } });
  }
  get alpha() {
    return this.resources.alphaUniforms.uniforms.uAlpha;
  }
  set alpha(alpha) {
    this.resources.alphaUniforms.uniforms.uAlpha = alpha;
  }
};
AlphaFilter.defaultOptions = { alpha: 1 };
