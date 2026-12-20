function compileBufferSync(uniforms, syncCodeByType, arraySyncCode) {
  let codeLines = [
    `
        var v = null;
        var v2 = null;
        var t = 0;
        var index = 0;
        var name = null;
        var arrayOffset = null;
    `,
  ];
  let previousOffset = 0;
  for (let uniformIndex = 0; uniformIndex < uniforms.length; uniformIndex++) {
    let uniform = uniforms[uniformIndex];
    let name = uniform.data.name;
    let handledByParser = false;
    let offset = 0;
    for (let j = 0; j < uniformParsers.length; j++)
      if (uniformParsers[j].test(uniform.data)) {
        offset = uniform.offset / 4;
        codeLines.push(`name = "${name}";`, `offset += ${offset - previousOffset};`, uniformParsers[j].ubo);
        handledByParser = true;
        break;
      }
    if (!handledByParser)
      if (uniform.data.size > 1) {
        offset = uniform.offset / 4;
        codeLines.push(arraySyncCode(uniform, offset - previousOffset));
      } else {
        let syncCode = syncCodeByType[uniform.data.type];
        offset = uniform.offset / 4;
        codeLines.push(`
                    v = uv.${name};
                    offset += ${offset - previousOffset};
                    ${syncCode};
                `);
      }
    previousOffset = offset;
  }
  let source = codeLines.join(`
`);
  return new Function("uv", "data", "dataInt32", "offset", source);
}
var initCompileBufferSync = __esm(() => {
  "use strict";

  initUniformParsers();
  __name(compileBufferSync, "compileBufferSync");
});
