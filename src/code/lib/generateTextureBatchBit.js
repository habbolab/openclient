function generateBindingSrc(i) {
  let e = [];
  if (i === 1) {
    e.push("@group(1) @binding(0) var textureSource1: texture_2d<f32>;");
    e.push("@group(1) @binding(1) var textureSampler1: sampler;");
  } else {
    let t = 0;
    for (let r = 0; r < i; r++) {
      e.push(`@group(1) @binding(${t++}) var textureSource${r + 1}: texture_2d<f32>;`);
      e.push(`@group(1) @binding(${t++}) var textureSampler${r + 1}: sampler;`);
    }
  }
  return e.join(`
`);
}
function generateSampleSrc(i) {
  let e = [];
  if (i === 1) e.push("outColor = textureSampleGrad(textureSource1, textureSampler1, vUV, uvDx, uvDy);");
  else {
    e.push("switch vTextureId {");
    for (let t = 0; t < i; t++) {
      if (t === i - 1) {
        e.push("  default:{");
      } else {
        e.push(`  case ${t}:{`);
      }
      e.push(`      outColor = textureSampleGrad(textureSource${t + 1}, textureSampler${t + 1}, vUV, uvDx, uvDy);`);
      e.push("      break;}");
    }
    e.push("}");
  }
  return e.join(`
`);
}
function generateTextureBatchBit(i) {
  if (!textureBatchBitGpuCache[i]) {
    textureBatchBitGpuCache[i] = {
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

                ${generateBindingSrc(i)}
            `,
        main: `
                var uvDx = dpdx(vUV);
                var uvDy = dpdy(vUV);

                ${generateSampleSrc(i)}
            `,
      },
    };
  }
  return textureBatchBitGpuCache[i];
}
function generateSampleGlSrc(i) {
  let e = [];
  for (let t = 0; t < i; t++) {
    if (t > 0) {
      e.push("else");
    }
    if (t < i - 1) {
      e.push(`if(vTextureId < ${t}.5)`);
    }
    e.push("{");
    e.push(`	outColor = texture(uTextures[${t}], vUV);`);
    e.push("}");
  }
  return e.join(`
`);
}
function generateTextureBatchBitGl(i) {
  if (!textureBatchBitGlCache[i]) {
    textureBatchBitGlCache[i] = {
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

                uniform sampler2D uTextures[${i}];

            `,
        main: `

                ${generateSampleGlSrc(i)}
            `,
      },
    };
  }
  return textureBatchBitGlCache[i];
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
