function parseLocations(i, e) {
  let t;
  for (; (t = locationRegex.exec(i)) !== null;) {
    let r = wgslToVertexTypes[t[3]] ?? "float32";
    e[t[2]] = {
      location: parseInt(t[1], 10),
      format: r,
      stride: getAttributeInfoFromFormat(r).stride,
      offset: 0,
      instance: false,
      start: 0,
    };
  }
  locationRegex.lastIndex = 0;
}
function stripComments(i) {
  return i.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
}
function extractAttributesFromGpuProgram({ source: i, entryPoint: e }) {
  let t = {};
  let r = stripComments(i);
  let index = r.indexOf(`fn ${e}(`);
  if (index === -1) return t;
  let index2 = r.indexOf("->", index);
  if (index2 === -1) return t;
  let o = r.substring(index, index2);
  parseLocations(o, t);
  if (Object.keys(t).length === 0) {
    let d = o.match(/\(\s*\w+\s*:\s*(\w+)/);
    if (d) {
      let c = d[1];
      let regExp = new RegExp(`struct\\s+${c}\\s*\\{([^}]+)\\}`, "s");
      let l = r.match(regExp);
      if (l) {
        parseLocations(l[1], t);
      }
    }
  }
  return t;
}
var wgslToVertexTypes;
var locationRegex;
var initExtractAttributesFromGpuProgram = __esm(() => {
  "use strict";

  initGetAttributeInfoFromFormat();
  wgslToVertexTypes = {
    f32: "float32",
    "vec2<f32>": "float32x2",
    "vec3<f32>": "float32x3",
    "vec4<f32>": "float32x4",
    vec2f: "float32x2",
    vec3f: "float32x3",
    vec4f: "float32x4",
    i32: "sint32",
    "vec2<i32>": "sint32x2",
    "vec3<i32>": "sint32x3",
    "vec4<i32>": "sint32x4",
    vec2i: "sint32x2",
    vec3i: "sint32x3",
    vec4i: "sint32x4",
    u32: "uint32",
    "vec2<u32>": "uint32x2",
    "vec3<u32>": "uint32x3",
    "vec4<u32>": "uint32x4",
    vec2u: "uint32x2",
    vec3u: "uint32x3",
    vec4u: "uint32x4",
    bool: "uint32",
    "vec2<bool>": "uint32x2",
    "vec3<bool>": "uint32x3",
    "vec4<bool>": "uint32x4",
  };
  locationRegex = /@location\((\d+)\)\s+([a-zA-Z0-9_]+)\s*:\s*([a-zA-Z0-9_<>]+)(?:,|\s|\)|$)/g;
  __name(parseLocations, "parseLocations");
  __name(stripComments, "stripComments");
  __name(extractAttributesFromGpuProgram, "extractAttributesFromGpuProgram");
});
