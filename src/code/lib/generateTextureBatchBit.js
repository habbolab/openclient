function generateBindingSrc(textureCount) {
  let lines = [];
  if (textureCount === 1) {
    lines.push("@group(1) @binding(0) var textureSource1: texture_2d<f32>;");
    lines.push("@group(1) @binding(1) var textureSampler1: sampler;");
  } else {
    let bindingIndex = 0;
    for (let textureIndex = 0; textureIndex < textureCount; textureIndex++) {
      lines.push(`@group(1) @binding(${bindingIndex++}) var textureSource${textureIndex + 1}: texture_2d<f32>;`);
      lines.push(`@group(1) @binding(${bindingIndex++}) var textureSampler${textureIndex + 1}: sampler;`);
    }
  }
  return lines.join(`
`);
}
function generateSampleSrc(textureCount) {
  let lines = [];
  if (textureCount === 1) lines.push("outColor = textureSampleGrad(textureSource1, textureSampler1, vUV, uvDx, uvDy);");
  else {
    lines.push("switch vTextureId {");
    for (let textureIndex = 0; textureIndex < textureCount; textureIndex++) {
      if (textureIndex === textureCount - 1) {
        lines.push("  default:{");
      } else {
        lines.push(`  case ${textureIndex}:{`);
      }
      lines.push(
        `      outColor = textureSampleGrad(textureSource${textureIndex + 1}, textureSampler${textureIndex + 1}, vUV, uvDx, uvDy);`,
      );
      lines.push("      break;}");
    }
    lines.push("}");
  }
  return lines.join(`
`);
}
function generateTextureBatchBit(textureCount) {
  if (!textureBatchBitGpuCache[textureCount]) {
    textureBatchBitGpuCache[textureCount] = {
      name: "texture-batch-bit",
      vertex: {
        header: `
                @in aTextureIdAndRound: vec2<u32>;
                @out @interpolate(flat) vTextureId : u32;
            `,
        main: `
                vTextureId = aTextureIdAndRound.y;
            `,
        end: `
                if(aTextureIdAndRound.x == 1)
                {
                    vPosition = vec4<f32>(roundPixels(vPosition.xy, globalUniforms.uResolution), vPosition.zw);
                }
            `,
      },
      fragment: {
        header: `
                @in @interpolate(flat) vTextureId: u32;

                ${generateBindingSrc(textureCount)}
            `,
        main: `
                var uvDx = dpdx(vUV);
                var uvDy = dpdy(vUV);

                ${generateSampleSrc(textureCount)}
            `,
      },
    };
  }
  return textureBatchBitGpuCache[textureCount];
}
function generateSampleGlSrc(textureCount) {
  let lines = [];
  for (let textureIndex = 0; textureIndex < textureCount; textureIndex++) {
    if (textureIndex > 0) {
      lines.push("else");
    }
    if (textureIndex < textureCount - 1) {
      lines.push(`if(vTextureId < ${textureIndex}.5)`);
    }
    lines.push("{");
    lines.push(`	outColor = texture(uTextures[${textureIndex}], vUV);`);
    lines.push("}");
  }
  return lines.join(`
`);
}
function generateTextureBatchBitGl(textureCount) {
  if (!textureBatchBitGlCache[textureCount]) {
    textureBatchBitGlCache[textureCount] = {
      name: "texture-batch-bit",
      vertex: {
        header: `
                in vec2 aTextureIdAndRound;
                out float vTextureId;

            `,
        main: `
                vTextureId = aTextureIdAndRound.y;
            `,
        end: `
                if(aTextureIdAndRound.x == 1.)
                {
                    gl_Position.xy = roundPixels(gl_Position.xy, uResolution);
                }
            `,
      },
      fragment: {
        header: `
                in float vTextureId;

                uniform sampler2D uTextures[${textureCount}];

            `,
        main: `

                ${generateSampleGlSrc(textureCount)}
            `,
      },
    };
  }
  return textureBatchBitGlCache[textureCount];
}
var textureBatchBitGpuCache;
var textureBatchBitGlCache;
var initGenerateTextureBatchBit = __esm(() => {
  "use strict";

  textureBatchBitGpuCache = {};
  __name(generateBindingSrc, "generateBindingSrc");
  __name(generateSampleSrc, "generateSampleSrc");
  __name(generateTextureBatchBit, "generateTextureBatchBit");
  textureBatchBitGlCache = {};
  __name(generateSampleGlSrc, "generateSampleGlSrc");
  __name(generateTextureBatchBitGl, "generateTextureBatchBitGl");
});
