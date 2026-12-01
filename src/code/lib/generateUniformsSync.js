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
    for (let o = 0; o < uniformParsers.length; o++) {
      let d = uniformParsers[o];
      if (a.type === d.type && d.test(a)) {
        t.push(`name = "${r}";`, uniformParsers[o].uniform);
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
