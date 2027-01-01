function extractFragmentOutputMaskFromGlProgram(source) {
  if (!source.includes("#version 300 es")) return source.includes("gl_FragData") ? null : 1;
  let strippedSource = stripShaderComments(source);
  let mask = 0;
  let match;
  for (; (match = fragmentOutputRegex.exec(strippedSource)) !== null;) {
    let location = match[1] === void 0 ? 0 : parseInt(match[1], 10);
    let arraySize = match[2] === void 0 ? 1 : parseInt(match[2], 10);
    mask |= ((1 << arraySize) - 1) << location;
  }
  fragmentOutputRegex.lastIndex = 0;
  return mask || (/\bout\b/.test(strippedSource) ? null : 0);
}
var fragmentOutputRegex;
var initExtractFragmentOutputMaskFromGlProgram = __esm(() => {
  "use strict";

  initStripShaderComments();
  fragmentOutputRegex = new RegExp(
    "(?:layout\\s*\\(\\s*location\\s*=\\s*(\\d+)\\s*\\)\\s*)?\\bout\\s+(?:(?:highp|mediump|lowp)\\s+)?\\w+\\s+\\w+\\s*(?:\\[\\s*(\\d+)\\s*\\])?\\s*;",
    "g",
  );
  __name(extractFragmentOutputMaskFromGlProgram, "extractFragmentOutputMaskFromGlProgram");
});
