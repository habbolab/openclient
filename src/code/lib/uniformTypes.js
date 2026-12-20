var uniformTypes;
var UNIFORM_TYPES_MAP;
var initUniformTypes = __esm(() => {
  "use strict";

  uniformTypes = [
    "f32",
    "i32",
    "u32",
    "vec2<f32>",
    "vec3<f32>",
    "vec4<f32>",
    "mat2x2<f32>",
    "mat3x3<f32>",
    "mat4x4<f32>",
    "mat3x2<f32>",
    "mat4x2<f32>",
    "mat2x3<f32>",
    "mat4x3<f32>",
    "mat2x4<f32>",
    "mat3x4<f32>",
    "vec2<i32>",
    "vec3<i32>",
    "vec4<i32>",
    "vec2<u32>",
    "vec3<u32>",
    "vec4<u32>",
  ];
  UNIFORM_TYPES_MAP = uniformTypes.reduce((map, type) => {
    map[type] = true;
    return map;
  }, {});
});
