function stripShaderComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
}
var initStripShaderComments = __esm(() => {
  "use strict";

  __name(stripShaderComments, "stripShaderComments");
});
