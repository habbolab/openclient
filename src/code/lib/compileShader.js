function compileShader(i, e, t) {
  let r = i.createShader(e);
  i.shaderSource(r, t);
  i.compileShader(r);
  return r;
}
var initCompileShader = __esm(() => {
  "use strict";

  __name(compileShader, "compileShader");
});
