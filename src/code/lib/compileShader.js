function compileShader(gl, type, source) {
  let shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}
var initCompileShader = __esm(() => {
  "use strict";

  __name(compileShader, "compileShader");
});
