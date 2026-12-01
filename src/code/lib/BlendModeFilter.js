var BlendModeFilter = class extends FilterExport {
  static {
    __name(this, "BlendModeFilter");
  }
  constructor(e) {
    let t = e.gpu;
    let r = compileBlendModeShader({ source: blendTemplateWgsl, ...t });
    let a = GpuProgram.from({
      vertex: { source: r, entryPoint: "mainVertex" },
      fragment: { source: r, entryPoint: "mainFragment" },
    });
    let s = e.gl;
    let o = compileBlendModeShader({ source: blendTemplateFrag, ...s });
    let d = GlProgramExport.from({ vertex: blendTemplateVert, fragment: o });
    let c = new UniformGroupExport({ uBlend: { value: 1, type: "f32" } });
    super({
      gpuProgram: a,
      glProgram: d,
      blendRequired: true,
      resources: { blendUniforms: c, uBackTexture: Texture.EMPTY },
    });
  }
};
