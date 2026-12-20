function generateIfTestSrc(i) {
  let e = "";
  for (let t = 0; t < i; ++t) {
    if (t > 0) {
      e += `
else `;
    }
    if (t < i - 1) {
      e += `if(test == ${t}.0){}`;
    }
  }
  return e;
}
function checkMaxIfStatementsInShader(i, e) {
  if (i === 0) throw new Error("Invalid value of `0` passed to `checkMaxIfStatementsInShader`");
  let shader = e.createShader(e.FRAGMENT_SHADER);
  try {
    for (;;) {
      let r = maxIfTestFragTemplate.replace(/%forloop%/gi, generateIfTestSrc(i));
      e.shaderSource(shader, r);
      e.compileShader(shader);
      if (!e.getShaderParameter(shader, e.COMPILE_STATUS)) i = (i / 2) | 0;
      else break;
    }
  } finally {
    e.deleteShader(shader);
  }
  return i;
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
