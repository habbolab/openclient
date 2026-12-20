function compileShader(i, e, t) {
  let shader = i.createShader(e);
  i.shaderSource(shader, t);
  i.compileShader(shader);
  return shader;
}
var initCompileShader = __esm(() => {
  "use strict";

  __name(compileShader, "compileShader");
});
