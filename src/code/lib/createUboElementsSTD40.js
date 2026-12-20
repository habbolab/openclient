function createUboElementsSTD40(uniformData) {
  let uboElements = uniformData.map((data) => ({ data, offset: 0, size: 0 }));
  let alignment = 16;
  let size = 0;
  let offset = 0;
  for (let i = 0; i < uboElements.length; i++) {
    let uboElement = uboElements[i];
    size = wgslToStd40Size[uboElement.data.type];
    if (!size) throw new Error(`Unknown type ${uboElement.data.type}`);
    if (uboElement.data.size > 1) {
      size = Math.max(size, alignment) * uboElement.data.size;
    }
    let paddedSize = size === 12 ? 16 : size;
    uboElement.size = size;
    let remainder = offset % alignment;
    if (remainder > 0 && alignment - remainder < paddedSize) {
      offset += (alignment - remainder) % 16;
    } else {
      offset += (size - (remainder % size)) % size;
    }
    uboElement.offset = offset;
    offset += size;
  }
  offset = Math.ceil(offset / 16) * 16;
  return { uboElements, size: offset };
}
var wgslToStd40Size;
var initCreateUboElementsSTD40 = __esm(() => {
  "use strict";

  wgslToStd40Size = {
    f32: 4,
    i32: 4,
    "vec2<f32>": 8,
    "vec3<f32>": 12,
    "vec4<f32>": 16,
    "vec2<i32>": 8,
    "vec3<i32>": 12,
    "vec4<i32>": 16,
    u32: 4,
    "vec2<u32>": 8,
    "vec3<u32>": 12,
    "vec4<u32>": 16,
    "mat2x2<f32>": 32,
    "mat3x3<f32>": 48,
    "mat4x4<f32>": 64,
  };
  __name(createUboElementsSTD40, "createUboElementsSTD40");
});
