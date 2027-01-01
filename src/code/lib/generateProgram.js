function generateProgram(gl, glProgram) {
  let vertexShader = compileShader(gl, gl.VERTEX_SHADER, glProgram.vertex);
  let fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, glProgram.fragment);
  let program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  let transformFeedbackVaryings = glProgram.transformFeedbackVaryings;
  if (transformFeedbackVaryings) {
    if (typeof gl.transformFeedbackVaryings != "function") {
      warn("TransformFeedback is not supported but TransformFeedbackVaryings are given.");
    } else {
      gl.transformFeedbackVaryings(
        program,
        transformFeedbackVaryings.names,
        transformFeedbackVaryings.bufferMode === "separate" ? gl.SEPARATE_ATTRIBS : gl.INTERLEAVED_ATTRIBS,
      );
    }
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    logProgramError(gl, program, vertexShader, fragmentShader);
  }
  glProgram._attributeData = extractAttributesFromGlProgram(
    program,
    gl,
    !/^[ \t]*#[ \t]*version[ \t]+300[ \t]+es[ \t]*$/m.test(glProgram.vertex),
  );
  glProgram._uniformData = getUniformData(program, gl);
  glProgram._uniformBlockData = getUboData(program, gl, transformFeedbackVaryings ? 1 : 0);
  for (let blockName in glProgram._uniformBlockData) {
    let { index, binding } = glProgram._uniformBlockData[blockName];
    gl.uniformBlockBinding(program, index, binding);
  }
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  let uniforms = {};
  for (let name in glProgram._uniformData) {
    let uniform = glProgram._uniformData[name];
    uniforms[name] = {
      location: gl.getUniformLocation(program, name),
      value: defaultValue(uniform.type, uniform.size),
    };
  }
  return new GlProgramData(program, uniforms);
}
var initGenerateProgram = __esm(() => {
  "use strict";

  initWarn();
  initGlProgramData();
  initCompileShader();
  initBooleanArray();
  initExtractAttributesFromGlProgram();
  initGetUboData();
  initGetUniformData();
  initLogPrettyShaderError();
  __name(generateProgram, "generateProgram");
});
