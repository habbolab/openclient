function generateUniformsSync(i, e) {
  let t = [
    `
        var v = null;
        var cv = null;
        var cu = null;
        var t = 0;
        var gl = renderer.gl;
        var name = null;
    `,
  ];
  for (let r in i.uniforms) {
    if (!e[r]) {
      if (i.uniforms[r] instanceof UniformGroupExport) {
        if (i.uniforms[r].ubo) {
          t.push(`
                        renderer.shader.bindUniformBlock(uv.${r}, "${r}");
                    `);
        } else {
          t.push(`
                        renderer.shader.updateUniformGroup(uv.${r});
                    `);
        }
      } else {
        if (i.uniforms[r] instanceof BufferResource) {
          t.push(`
                        renderer.shader.bindBufferResource(uv.${r}, "${r}");
                    `);
        }
      }
      continue;
    }
    let a = i.uniformStructures[r];
    let s = false;
    for (let i = 0; i < uniformParsers.length; i++) {
      let d = uniformParsers[i];
      if (a.type === d.type && d.test(a)) {
        t.push(`name = "${r}";`, uniformParsers[i].uniform);
        s = true;
        break;
      }
    }
    if (!s) {
      let d = (a.size === 1 ? uniformToSingleSetters : uniformToArraySetters)[a.type].replace(
        "location",
        `ud["${r}"].location`,
      );
      t.push(`
            cu = ud["${r}"];
            cv = cu.value;
            v = uv["${r}"];
            ${d};`);
    }
  }
  return new Function(
    "ud",
    "uv",
    "renderer",
    "syncData",
    t.join(`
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
