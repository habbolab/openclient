function generateUniformsSync(uniformGroup, syncData) {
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
  for (let uniformName in uniformGroup.uniforms) {
    if (!syncData[uniformName]) {
      if (uniformGroup.uniforms[uniformName] instanceof UniformGroupExport) {
        if (uniformGroup.uniforms[uniformName].ubo) {
          sourceLines.push(`
                        renderer.shader.bindUniformBlock(uv.${uniformName}, "${uniformName}");
                    `);
        } else {
          sourceLines.push(`
                        renderer.shader.updateUniformGroup(uv.${uniformName});
                    `);
        }
      } else {
        if (uniformGroup.uniforms[uniformName] instanceof BufferResource) {
          sourceLines.push(`
                        renderer.shader.bindBufferResource(uv.${uniformName}, "${uniformName}");
                    `);
        }
      }
      continue;
    }
    let uniformStructure = uniformGroup.uniformStructures[uniformName];
    let parserFound = false;
    for (let i = 0; i < uniformParsers.length; i++) {
      let parser = uniformParsers[i];
      if (uniformStructure.type === parser.type && parser.test(uniformStructure)) {
        sourceLines.push(`name = "${uniformName}";`, uniformParsers[i].uniform);
        parserFound = true;
        break;
      }
    }
    if (!parserFound) {
      let setter = (uniformStructure.size === 1 ? uniformToSingleSetters : uniformToArraySetters)[
        uniformStructure.type
      ].replace("location", `ud["${uniformName}"].location`);
      sourceLines.push(`
            cu = ud["${uniformName}"];
            cv = cu.value;
            v = uv["${uniformName}"];
            ${setter};`);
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
