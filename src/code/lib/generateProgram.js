function generateProgram(i, e) {
  let t = compileShader(i, i.VERTEX_SHADER, e.vertex);
  let r = compileShader(i, i.FRAGMENT_SHADER, e.fragment);
  let a = i.createProgram();
  i.attachShader(a, t);
  i.attachShader(a, r);
  let s = e.transformFeedbackVaryings;
  if (s) {
    if (typeof i.transformFeedbackVaryings != "function") {
      warn("TransformFeedback is not supported but TransformFeedbackVaryings are given.");
    } else {
      i.transformFeedbackVaryings(a, s.names, s.bufferMode === "separate" ? i.SEPARATE_ATTRIBS : i.INTERLEAVED_ATTRIBS);
    }
  }
  i.linkProgram(a);
  if (!i.getProgramParameter(a, i.LINK_STATUS)) {
    logProgramError(i, a, t, r);
  }
  e._attributeData = extractAttributesFromGlProgram(
    a,
    i,
    !/^[ \t]*#[ \t]*version[ \t]+300[ \t]+es[ \t]*$/m.test(e.vertex),
  );
  e._uniformData = getUniformData(a, i);
  e._uniformBlockData = getUboData(a, i);
  i.deleteShader(t);
  i.deleteShader(r);
  let o = {};
  for (let c in e._uniformData) {
    let f = e._uniformData[c];
    o[c] = { location: i.getUniformLocation(a, c), value: defaultValue(f.type, f.size) };
  }
  return new GlProgramData(a, o);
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
