function booleanArray(length) {
  let values = new Array(length);
  for (let i = 0; i < values.length; i++) values[i] = false;
  return values;
}
function defaultValue(type, count) {
  switch (type) {
    case "float":
      return 0;
    case "vec2":
      return new Float32Array(2 * count);
    case "vec3":
      return new Float32Array(3 * count);
    case "vec4":
      return new Float32Array(4 * count);
    case "int":
    case "uint":
    case "sampler2D":
    case "sampler2DArray":
    case "sampler3D":
      return 0;
    case "ivec2":
      return new Int32Array(2 * count);
    case "ivec3":
      return new Int32Array(3 * count);
    case "ivec4":
      return new Int32Array(4 * count);
    case "uvec2":
      return new Uint32Array(2 * count);
    case "uvec3":
      return new Uint32Array(3 * count);
    case "uvec4":
      return new Uint32Array(4 * count);
    case "bool":
      return false;
    case "bvec2":
      return booleanArray(2 * count);
    case "bvec3":
      return booleanArray(3 * count);
    case "bvec4":
      return booleanArray(4 * count);
    case "mat2":
      return new Float32Array([1, 0, 0, 1]);
    case "mat3":
      return new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    case "mat4":
      return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  }
  return null;
}
var initBooleanArray = __esm(() => {
  "use strict";

  __name(booleanArray, "booleanArray");
  __name(defaultValue, "defaultValue");
});
