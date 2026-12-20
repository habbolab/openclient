function generateUniformsSync(i, syncData) {
  let sourceLines = [
    `
        var v = null;
        var cv = null;
        var cu = null;
        var t = 0;
        var gl = renderer.gl;
        var name = null;
    `,
  ];
  for (let uniformName in i.uniforms) {
    if (!syncData[uniformName]) {
      if (i.uniforms[uniformName] instanceof UniformGroupExport) {
        if (i.uniforms[uniformName].ubo) {
          sourceLines.push(`
                        renderer.shader.bindUniformBlock(uv.${uniformName}, "${uniformName}");
                    `);
        } else {
          sourceLines.push(`
                        renderer.shader.updateUniformGroup(uv.${uniformName});
                    `);
        }
      } else {
        if (i.uniforms[uniformName] instanceof BufferResource) {
          sourceLines.push(`
                        renderer.shader.bindBufferResource(uv.${uniformName}, "${uniformName}");
                    `);
        }
      }
      continue;
    }
    let uniformStructure = i.uniformStructures[uniformName];
    let parserFound = false;
    for (let i = 0; i < uniformParsers.length; i++) {
      let d = uniformParsers[i];
      if (uniformStructure.type === d.type && d.test(uniformStructure)) {
        sourceLines.push(`name = "${uniformName}";`, uniformParsers[i].uniform);
        parserFound = true;
        break;
      }
    }
    if (!parserFound) {
      let d = (uniformStructure.size === 1 ? uniformToSingleSetters : uniformToArraySetters)[
        uniformStructure.type
      ].replace("location", `ud["${uniformName}"].location`);
      sourceLines.push(`
            cu = ud["${uniformName}"];
            cv = cu.value;
            v = uv["${uniformName}"];
            ${d};`);
    }
  }
  return new Function(
    "ud",
    "uv",
    "renderer",
    "syncData",
    sourceLines.join(`
`),
  );
}
var initGenerateUniformsSync = __esm(() => {
  "use strict";

  initBufferResource();
  initUniformGroup();
  initUniformParsers();
  initUniformSetters();
  __name(generateUniformsSync, "generateUniformsSync");
});
