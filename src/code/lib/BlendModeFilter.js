var BlendModeFilter = class extends FilterExport {
  static {
    __name(this, "BlendModeFilter");
  }
  constructor(options) {
    let gpu = options.gpu;
    let gpuSource = compileBlendModeShader({ source: blendTemplateWgsl, ...gpu });
    let gpuProgram = GpuProgram.from({
      vertex: { source: gpuSource, entryPoint: "mainVertex" },
      fragment: { source: gpuSource, entryPoint: "mainFragment" },
    });
    let gl = options.gl;
    let glFragment = compileBlendModeShader({ source: blendTemplateFrag, ...gl });
    let glProgram = GlProgramExport.from({ vertex: blendTemplateVert, fragment: glFragment });
    let uniformGroupExport = new UniformGroupExport({ uBlend: { value: 1, type: "f32" } });
    super({
      gpuProgram,
      glProgram,
      blendRequired: true,
      resources: { blendUniforms: uniformGroupExport, uBackTexture: Texture.EMPTY },
    });
  }
};
