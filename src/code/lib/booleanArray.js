function booleanArray(i) {
  let e = new Array(i);
  for (let t = 0; t < e.length; t++) e[t] = false;
  return e;
}
function defaultValue(i, e) {
  switch (i) {
    case "float":
      return 0;
    case "vec2":
      return new Float32Array(2 * e);
    case "vec3":
      return new Float32Array(3 * e);
    case "vec4":
      return new Float32Array(4 * e);
    case "int":
    case "uint":
    case "sampler2D":
    case "sampler2DArray":
    case "sampler3D":
      return 0;
    case "ivec2":
      return new Int32Array(2 * e);
    case "ivec3":
      return new Int32Array(3 * e);
    case "ivec4":
      return new Int32Array(4 * e);
    case "uvec2":
      return new Uint32Array(2 * e);
    case "uvec3":
      return new Uint32Array(3 * e);
    case "uvec4":
      return new Uint32Array(4 * e);
    case "bool":
      return false;
    case "bvec2":
      return booleanArray(2 * e);
    case "bvec3":
      return booleanArray(3 * e);
    case "bvec4":
      return booleanArray(4 * e);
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
