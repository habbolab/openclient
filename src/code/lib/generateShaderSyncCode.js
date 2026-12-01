function generateShaderSyncCode(i, e) {
  let t = [];
  let r = [
    `
        var g = s.groups;
        var sS = r.shader;
        var p = s.glProgram;
        var ugS = r.uniformGroup;
        var resources;
    `,
  ];
  let a = false;
  let s = 0;
  let o = e._getProgramData(i.glProgram);
  for (let c in i.groups) {
    let f = i.groups[c];
    t.push(`
            resources = g[${c}].resources;
        `);
    for (let l in f.resources) {
      let b = f.resources[l];
      if (b instanceof UniformGroupExport) {
        if (b.ubo) {
          let _ = i._uniformBindMap[c][Number(l)];
          t.push(`
                        sS.bindUniformBlock(
                            resources[${l}],
                            '${_}',
                            ${i.glProgram._uniformBlockData[_].index}
                        );
                    `);
        } else
          t.push(`
                        ugS.updateUniformGroup(resources[${l}], p, sD);
                    `);
      } else if (b instanceof BufferResource) {
        let _ = i._uniformBindMap[c][Number(l)];
        t.push(`
                    sS.bindUniformBlock(
                        resources[${l}],
                        '${_}',
                        ${i.glProgram._uniformBlockData[_].index}
                    );
                `);
      } else if (b instanceof TextureSourceRef || b instanceof TextureView) {
        let _ = i._uniformBindMap[c][l];
        let u = o.uniformData[_];
        if (u) {
          if (!a) {
            a = true;
            r.push(`
                        var tS = r.texture;
                        `);
          }
          e._gl.uniform1i(u.location, s);
          t.push(`
                        tS.bind(resources[${l}], ${s});
                    `);
          s++;
        }
      }
    }
  }
  let d = [...r, ...t].join(`
`);
  return new Function("r", "s", "sD", d);
}
var initGenerateShaderSyncCode = __esm(() => {
  "use strict";

  initBufferResource();
  initUniformGroup();
  initTextureSource();
  initTextureView();
  __name(generateShaderSyncCode, "generateShaderSyncCode");
});
