var AntiAliasType = { ADVANCED: "advanced", NORMAL: "normal" };
initGlUboSystem();
initGlShaderSystem();
initGlUniformGroupSystem();
initGpuUboSystem();
initUboSystem();
initAbstractRenderer();
initBuffer();
initBufferUsage();
initGeometry();
initGetAttributeInfoFromFormat();
initViewableBuffer();
function createIndicesForQuads(quadCount, outBuffer = null) {
  let indexCount = quadCount * 6;
  if (indexCount > 65535) {
    if (!outBuffer) {
      outBuffer = new Uint32Array(indexCount);
    }
  } else {
    if (!outBuffer) {
      outBuffer = new Uint16Array(indexCount);
    }
  }
  if (outBuffer.length !== indexCount)
    throw new Error(`Out buffer length is incorrect, got ${outBuffer.length} and expected ${indexCount}`);
  for (let indexOffset = 0, vertexOffset = 0; indexOffset < indexCount; indexOffset += 6, vertexOffset += 4) {
    outBuffer[indexOffset + 0] = vertexOffset + 0;
    outBuffer[indexOffset + 1] = vertexOffset + 1;
    outBuffer[indexOffset + 2] = vertexOffset + 2;
    outBuffer[indexOffset + 3] = vertexOffset + 0;
    outBuffer[indexOffset + 4] = vertexOffset + 2;
    outBuffer[indexOffset + 5] = vertexOffset + 3;
  }
  return outBuffer;
}
__name(createIndicesForQuads, "createIndicesForQuads");
initGetAttributeInfoFromFormat();
function generateParticleUpdateFunction(attributes) {
  return {
    dynamicUpdate: generateUpdateFunction(attributes, true),
    staticUpdate: generateUpdateFunction(attributes, false),
  };
}
__name(generateParticleUpdateFunction, "generateParticleUpdateFunction");
function generateUpdateFunction(attributes, isDynamic) {
  let codeParts = [];
  codeParts.push(`

        var index = 0;

        for (let i = 0; i < ps.length; ++i)
        {
            const p = ps[i];

            `);
  let stride = 0;
  for (let attributeName in attributes) {
    let attribute = attributes[attributeName];
    if (isDynamic !== attribute.dynamic) continue;
    codeParts.push(`offset = index + ${stride}`);
    codeParts.push(attribute.code);
    let attributeInfoFromFormat = getAttributeInfoFromFormat(attribute.format);
    stride += attributeInfoFromFormat.stride / 4;
  }
  codeParts.push(`
            index += stride * 4;
        }
    `);
  codeParts.unshift(`
        var stride = ${stride};
        var offset = 0, w0 = 0, w1 = 0, h0 = 0, h1 = 0;
    `);
  let code = codeParts.join(`
`);
  return new Function("ps", "f32v", "u32v", code);
}
__name(generateUpdateFunction, "generateUpdateFunction");
