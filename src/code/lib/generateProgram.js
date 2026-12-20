function generateProgram(i, e) {
  let t = compileShader(i, i.VERTEX_SHADER, e.vertex);
  let r = compileShader(i, i.FRAGMENT_SHADER, e.fragment);
  let program = i.createProgram();
  i.attachShader(program, t);
  i.attachShader(program, r);
  let transformFeedbackVaryings = e.transformFeedbackVaryings;
  if (transformFeedbackVaryings) {
    if (typeof i.transformFeedbackVaryings != "function") {
      warn("TransformFeedback is not supported but TransformFeedbackVaryings are given.");
    } else {
      i.transformFeedbackVaryings(
        program,
        transformFeedbackVaryings.names,
        transformFeedbackVaryings.bufferMode === "separate" ? i.SEPARATE_ATTRIBS : i.INTERLEAVED_ATTRIBS,
      );
    }
  }
  i.linkProgram(program);
  if (!i.getProgramParameter(program, i.LINK_STATUS)) {
    logProgramError(i, program, t, r);
  }
  e._attributeData = extractAttributesFromGlProgram(
    program,
    i,
    !/^[ \t]*#[ \t]*version[ \t]+300[ \t]+es[ \t]*$/m.test(e.vertex),
  );
  e._uniformData = getUniformData(program, i);
  e._uniformBlockData = getUboData(program, i);
  i.deleteShader(t);
  i.deleteShader(r);
  let o = {};
  for (let c in e._uniformData) {
    let f = e._uniformData[c];
    o[c] = { location: i.getUniformLocation(program, c), value: defaultValue(f.type, f.size) };
  }
  return new GlProgramData(program, o);
}
var initGenerateProgram = __esm(() => {
  "use strict";

  initWarn();
  initGlProgramData();
  initCompileShader();
  initBooleanArray();
  ___Xe();
  initGetUboData();
  initGetUniformData();
  initLogPrettyShaderError();
  __name(generateProgram, "generateProgram");
});
