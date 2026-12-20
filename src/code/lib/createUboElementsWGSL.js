function createUboElementsWGSL(i) {
  let e = i.map((data) => ({ data, offset: 0, size: 0 }));
  let t = 0;
  for (let i = 0; i < e.length; i++) {
    let a = e[i];
    let s = wgslAlignSizeData[a.data.type].size;
    let align = wgslAlignSizeData[a.data.type].align;
    if (!wgslAlignSizeData[a.data.type]) throw new Error(`[Pixi.js] WebGPU UniformBuffer: Unknown type ${a.data.type}`);
    if (a.data.size > 1) {
      s = Math.max(s, align) * a.data.size;
    }
    t = Math.ceil(t / align) * align;
    a.size = s;
    a.offset = t;
    t += s;
  }
  t = Math.ceil(t / 16) * 16;
  return { uboElements: e, size: t };
}
var wgslAlignSizeData;
var initCreateUboElementsWGSL = __esm(() => {
  "use strict";

  wgslAlignSizeData = {
    i32: { align: 4, size: 4 },
    u32: { align: 4, size: 4 },
    f32: { align: 4, size: 4 },
    f16: { align: 2, size: 2 },
    "vec2<i32>": { align: 8, size: 8 },
    "vec2<u32>": { align: 8, size: 8 },
    "vec2<f32>": { align: 8, size: 8 },
    "vec2<f16>": { align: 4, size: 4 },
    "vec3<i32>": { align: 16, size: 12 },
    "vec3<u32>": { align: 16, size: 12 },
    "vec3<f32>": { align: 16, size: 12 },
    "vec3<f16>": { align: 8, size: 6 },
    "vec4<i32>": { align: 16, size: 16 },
    "vec4<u32>": { align: 16, size: 16 },
    "vec4<f32>": { align: 16, size: 16 },
    "vec4<f16>": { align: 8, size: 8 },
    "mat2x2<f32>": { align: 8, size: 16 },
    "mat2x2<f16>": { align: 4, size: 8 },
    "mat3x2<f32>": { align: 8, size: 24 },
    "mat3x2<f16>": { align: 4, size: 12 },
    "mat4x2<f32>": { align: 8, size: 32 },
    "mat4x2<f16>": { align: 4, size: 16 },
    "mat2x3<f32>": { align: 16, size: 32 },
    "mat2x3<f16>": { align: 8, size: 16 },
    "mat3x3<f32>": { align: 16, size: 48 },
    "mat3x3<f16>": { align: 8, size: 24 },
    "mat4x3<f32>": { align: 16, size: 64 },
    "mat4x3<f16>": { align: 8, size: 32 },
    "mat2x4<f32>": { align: 16, size: 32 },
    "mat2x4<f16>": { align: 8, size: 16 },
    "mat3x4<f32>": { align: 16, size: 48 },
    "mat3x4<f16>": { align: 8, size: 24 },
    "mat4x4<f32>": { align: 16, size: 64 },
    "mat4x4<f16>": { align: 8, size: 32 },
  };
  __name(createUboElementsWGSL, "createUboElementsWGSL");
});
