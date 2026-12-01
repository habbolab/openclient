function setProgramName(i, { name: e = "pixi-program" }, t = true) {
  e = e.replace(/\s+/g, "-");
  e += t ? "-fragment" : "-vertex";
  let r = t ? fragmentNameCache : vertexNameCache;
  if (r[e]) {
    r[e]++;
    e += `-${r[e]}`;
  } else {
    r[e] = 1;
  }
  return i.indexOf("#define SHADER_NAME") !== -1
    ? i
    : `${`#define SHADER_NAME ${e}`}
${i}`;
}
var fragmentNameCache;
var vertexNameCache;
var initSetProgramName = __esm(() => {
  "use strict";

  fragmentNameCache = {};
  vertexNameCache = {};
  __name(setProgramName, "setProgramName");
});
