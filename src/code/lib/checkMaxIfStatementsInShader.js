function generateIfTestSrc(maxIfs) {
  let src = "";
  for (let index = 0; index < maxIfs; ++index) {
    if (index > 0) {
      src += `
else `;
    }
    if (index < maxIfs - 1) {
      src += `if(test == ${index}.0){}`;
    }
  }
  return src;
}
function checkMaxIfStatementsInShader(maxIfs, gl) {
  if (maxIfs === 0) throw new Error("Invalid value of `0` passed to `checkMaxIfStatementsInShader`");
  let shader = gl.createShader(gl.FRAGMENT_SHADER);
  try {
    for (;;) {
      let fragmentSrc = maxIfTestFragTemplate.replace(/%forloop%/gi, generateIfTestSrc(maxIfs));
      gl.shaderSource(shader, fragmentSrc);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) maxIfs = (maxIfs / 2) | 0;
      else break;
    }
  } finally {
    gl.deleteShader(shader);
  }
  return maxIfs;
}
var maxIfTestFragTemplate;
var initMaxIfStatementsInShader = __esm(() => {
  "use strict";

  maxIfTestFragTemplate = [
    "precision mediump float;",
    "void main(void){",
    "float test = 0.1;",
    "%forloop%",
    "gl_FragColor = vec4(0.0);",
    "}",
  ].join(`
`);
  __name(generateIfTestSrc, "generateIfTestSrc");
  __name(checkMaxIfStatementsInShader, "checkMaxIfStatementsInShader");
});
