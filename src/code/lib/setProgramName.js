function setProgramName(source, { name: name = "pixi-program" }, isFragment = true) {
  name = name.replace(/\s+/g, "-");
  name += isFragment ? "-fragment" : "-vertex";
  let nameCache = isFragment ? fragmentNameCache : vertexNameCache;
  if (nameCache[name]) {
    nameCache[name]++;
    name += `-${nameCache[name]}`;
  } else {
    nameCache[name] = 1;
  }
  return source.indexOf("#define SHADER_NAME") !== -1
    ? source
    : `${`#define SHADER_NAME ${name}`}
${source}`;
}
var fragmentNameCache;
var vertexNameCache;
var initSetProgramName = __esm(() => {
  "use strict";

  fragmentNameCache = {};
  vertexNameCache = {};
  __name(setProgramName, "setProgramName");
});
