function extractFragmentOutputMaskFromGlProgram(i) {
  if (!i.includes("#version 300 es")) return i.includes("gl_FragData") ? null : 1;
  let e = stripShaderComments(i);
  let t = 0;
  let r;
  for (; (r = __Rtt.exec(e)) !== null;) {
    let a = r[1] === void 0 ? 0 : parseInt(r[1], 10);
    let n = r[2] === void 0 ? 1 : parseInt(r[2], 10);
    t |= ((1 << n) - 1) << a;
  }
  __Rtt.lastIndex = 0;
  return t || (/\bout\b/.test(e) ? null : 0);
}
var __Rtt;
var __Stt = __esm(() => {
  "use strict";

  __Gde();
  __Rtt = new RegExp(
    "(?:layout\\s*\\(\\s*location\\s*=\\s*(\\d+)\\s*\\)\\s*)?\\bout\\s+(?:(?:highp|mediump|lowp)\\s+)?\\w+\\s+\\w+\\s*(?:\\[\\s*(\\d+)\\s*\\])?\\s*;",
    "g",
  );
  __name(extractFragmentOutputMaskFromGlProgram, "extractFragmentOutputMaskFromGlProgram");
});
