function invert(map) {
  let result = {};
  for (let key in map) result[map[key]] = key;
  return result;
}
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
    let uniformBindMap = group.layout ? invert(group.layout) : shader._uniformBindMap[groupIndex];
    groupCode.push(`
            resources = g[${groupIndex}].resources;
        `);
    for (let resourceIndex in group.resources) {
      let resource = group.resources[resourceIndex];
      if (resource instanceof UniformGroupExport && !resource.ubo)
        groupCode.push(`
                    ugS.updateUniformGroup(resources[${resourceIndex}], p, sD);
                `);
      else if (resource instanceof UniformGroupExport || resource instanceof BufferResource) {
        let blockName = uniformBindMap[Number(resourceIndex)];
        if (shader.glProgram._uniformBlockData[blockName]) {
          groupCode.push(`
                        sS.bindUniformBlock(
                            resources[${resourceIndex}],
                            '${blockName}'
                        );
                    `);
        }
      } else if (resource instanceof TextureSourceRef || resource instanceof TextureView) {
        let uniformName = uniformBindMap[Number(resourceIndex)];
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
  __name(invert, "invert");
  __name(generateShaderSyncCode, "generateShaderSyncCode");
});
