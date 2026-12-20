function parseLocations(source, attributes) {
  let match;
  for (; (match = locationRegex.exec(source)) !== null;) {
    let format = wgslToVertexTypes[match[3]] ?? "float32";
    attributes[match[2]] = {
      location: parseInt(match[1], 10),
      format,
      stride: getAttributeInfoFromFormat(format).stride,
      offset: 0,
      instance: false,
      start: 0,
    };
  }
  locationRegex.lastIndex = 0;
}
function stripComments(source) {
  return source.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
}
function extractAttributesFromGpuProgram({ source, entryPoint }) {
  let attributes = {};
  let strippedSource = stripComments(source);
  let index = strippedSource.indexOf(`fn ${entryPoint}(`);
  if (index === -1) return attributes;
  let arrowIndex = strippedSource.indexOf("->", index);
  if (arrowIndex === -1) return attributes;
  let entryPointSignature = strippedSource.substring(index, arrowIndex);
  parseLocations(entryPointSignature, attributes);
  if (Object.keys(attributes).length === 0) {
    let paramMatch = entryPointSignature.match(/\(\s*\w+\s*:\s*(\w+)/);
    if (paramMatch) {
      let structName = paramMatch[1];
      let regExp = new RegExp(`struct\\s+${structName}\\s*\\{([^}]+)\\}`, "s");
      let structMatch = strippedSource.match(regExp);
      if (structMatch) {
        parseLocations(structMatch[1], attributes);
      }
    }
  }
  return attributes;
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
