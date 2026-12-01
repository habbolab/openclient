function createUboElementsSTD40(i) {
  let e = i.map((s) => ({ data: s, offset: 0, size: 0 }));
  let t = 16;
  let r = 0;
  let a = 0;
  for (let s = 0; s < e.length; s++) {
    let o = e[s];
    r = wgslToStd40Size[o.data.type];
    if (!r) throw new Error(`Unknown type ${o.data.type}`);
    if (o.data.size > 1) {
      r = Math.max(r, t) * o.data.size;
    }
    let d = r === 12 ? 16 : r;
    o.size = r;
    let c = a % t;
    if (c > 0 && t - c < d) {
      a += (t - c) % 16;
    } else {
      a += (r - (c % r)) % r;
    }
    o.offset = a;
    a += r;
  }
  a = Math.ceil(a / 16) * 16;
  return { uboElements: e, size: a };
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
