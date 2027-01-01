function locationMask(source) {
  let mask = 0;
  let match;
  for (; (match = LocationRegex.exec(source)) !== null;) mask |= 1 << parseInt(match[1], 10);
  LocationRegex.lastIndex = 0;
  return mask;
}
function extractFragmentOutputMaskFromGpuProgram({ source, entryPoint }) {
  if (!entryPoint) return null;
  let code = stripShaderComments(source);
  let fnMatch = new RegExp(`fn\\s+${entryPoint}\\s*\\(`).exec(code);
  if (!fnMatch) return null;
  let depth = 1;
  let pos = fnMatch.index + fnMatch[0].length;
  for (; pos < code.length && depth > 0;) {
    let char = code[pos++];
    if (char === "(") {
      depth++;
    } else {
      if (char === ")") {
        depth--;
      }
    }
  }
  let index = code.indexOf("{", pos);
  if (index === -1) return null;
  let returnClause = code.substring(pos, index).trim();
  if (!returnClause.startsWith("->")) return 0;
  let returnType = returnClause.substring(2).trim();
  if (returnType.startsWith("@builtin")) return 0;
  if (returnType.startsWith("@location")) return locationMask(returnType);
  if (!/^\w+$/.test(returnType)) return null;
  let structMatch = new RegExp(`struct\\s+${returnType}\\s*\\{([^}]*)\\}`).exec(code);
  return structMatch ? locationMask(structMatch[1]) : null;
}
var LocationRegex;
var InitLocationMask = __esm(() => {
  "use strict";

  initStripShaderComments();
  LocationRegex = /@location\(\s*(\d+)\s*\)/g;
  __name(locationMask, "locationMask");
  __name(extractFragmentOutputMaskFromGpuProgram, "extractFragmentOutputMaskFromGpuProgram");
});
