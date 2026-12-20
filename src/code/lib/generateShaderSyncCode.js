function generateShaderSyncCode(shader, shaderSystem) {
  let groupCode = [];
  let header = [
    `
        var g = s.groups;
        var sS = r.shader;
        var p = s.glProgram;
        var ugS = r.uniformGroup;
        var resources;
    `,
  ];
  let textureBound = false;
  let textureUnit = 0;
  let programData = shaderSystem._getProgramData(shader.glProgram);
  for (let groupIndex in shader.groups) {
    let group = shader.groups[groupIndex];
    groupCode.push(`
            resources = g[${groupIndex}].resources;
        `);
    for (let resourceIndex in group.resources) {
      let resource = group.resources[resourceIndex];
      if (resource instanceof UniformGroupExport) {
        if (resource.ubo) {
          let blockName = shader._uniformBindMap[groupIndex][Number(resourceIndex)];
          groupCode.push(`
                        sS.bindUniformBlock(
                            resources[${resourceIndex}],
                            '${blockName}',
                            ${shader.glProgram._uniformBlockData[blockName].index}
                        );
                    `);
        } else
          groupCode.push(`
                        ugS.updateUniformGroup(resources[${resourceIndex}], p, sD);
                    `);
      } else if (resource instanceof BufferResource) {
        let blockName = shader._uniformBindMap[groupIndex][Number(resourceIndex)];
        groupCode.push(`
                    sS.bindUniformBlock(
                        resources[${resourceIndex}],
                        '${blockName}',
                        ${shader.glProgram._uniformBlockData[blockName].index}
                    );
                `);
      } else if (resource instanceof TextureSourceRef || resource instanceof TextureView) {
        let uniformName = shader._uniformBindMap[groupIndex][resourceIndex];
        let uniformData = programData.uniformData[uniformName];
        if (uniformData) {
          if (!textureBound) {
            textureBound = true;
            header.push(`
                        var tS = r.texture;
                        `);
          }
          shaderSystem._gl.uniform1i(uniformData.location, textureUnit);
          groupCode.push(`
                        tS.bind(resources[${resourceIndex}], ${textureUnit});
                    `);
          textureUnit++;
        }
      }
    }
  }
  let code = [...header, ...groupCode].join(`
`);
  return new Function("r", "s", "sD", code);
}
var initGenerateShaderSyncCode = __esm(() => {
  "use strict";

  initBufferResource();
  initUniformGroup();
  initTextureSource();
  initTextureView();
  __name(generateShaderSyncCode, "generateShaderSyncCode");
});
