function compileHighShaderGpuProgram({ bits: i, name: e }) {
  let t = compileHighShader({
    template: { fragment: fragmentGpuTemplate, vertex: vertexGpuTemplate },
    bits: [globalUniformsBit, ...i],
  });
  return GpuProgram.from({
    name: e,
    vertex: { source: t.vertex, entryPoint: "main" },
    fragment: { source: t.fragment, entryPoint: "main" },
  });
}
function compileHighShaderGlProgram({ bits: i, name: e }) {
  return new GlProgramExport({
    name: e,
    ...compileHighShaderGl({
      template: { vertex: vertexGlTemplate, fragment: ___Ye },
      bits: [globalUniformsBitGl, ...i],
    }),
  });
}
var initCompileHighShaderGpuProgram = __esm(() => {
  "use strict";

  initGlProgram();
  initGpuProgram();
  initCompileHighShader();
  initDefaultProgramTemplate();
  initGlobalUniformsBit();
  __name(compileHighShaderGpuProgram, "compileHighShaderGpuProgram");
  __name(compileHighShaderGlProgram, "compileHighShaderGlProgram");
});
