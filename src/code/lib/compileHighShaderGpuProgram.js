function compileHighShaderGpuProgram({ bits, name }) {
  let shader = compileHighShader({
    template: { fragment: fragmentGpuTemplate, vertex: vertexGpuTemplate },
    bits: [globalUniformsBit, ...bits],
  });
  return GpuProgram.from({
    name,
    vertex: { source: shader.vertex, entryPoint: "main" },
    fragment: { source: shader.fragment, entryPoint: "main" },
  });
}
function compileHighShaderGlProgram({ bits, name }) {
  return new GlProgramExport({
    name,
    ...compileHighShaderGl({
      template: { vertex: vertexGlTemplate, fragment: fragmentGlTemplate },
      bits: [globalUniformsBitGl, ...bits],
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
