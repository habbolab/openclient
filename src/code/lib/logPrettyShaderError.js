function logPrettyShaderError(i, e) {
  let shaderSource = i.getShaderSource(e);
  if (shaderSource === null) {
    console.error("PixiJS Error: Could not retrieve shader source (WebGL context may be lost).");
    return;
  }
  let r = shaderSource
    .split(
      `
`,
    )
    .map((l, b) => `${b}: ${l}`);
  let shaderInfoLog = i.getShaderInfoLog(e) ?? "";
  let s = shaderInfoLog.split(`
`);
  let o = {};
  let d = s
    .map((l) => parseFloat(l.replace(/^ERROR\: 0\:([\d]+)\:.*$/, "$1")))
    .filter((l) => (l && !o[l] ? ((o[l] = true), true) : false));
  let c = [""];
  d.forEach((l) => {
    r[l - 1] = `%c${r[l - 1]}%c`;
    c.push("background: #FF0000; color:#FFFFFF; font-size: 10px", "font-size: 10px");
  });
  let f = r.join(`
`);
  c[0] = f;
  console.error(shaderInfoLog);
  console.groupCollapsed("click to view full shader code");
  console.warn(...c);
  console.groupEnd();
}
function logProgramError(i, e, t, r) {
  if (!i.getProgramParameter(e, i.LINK_STATUS)) {
    if (!i.getShaderParameter(t, i.COMPILE_STATUS)) {
      logPrettyShaderError(i, t);
    }
    if (!i.getShaderParameter(r, i.COMPILE_STATUS)) {
      logPrettyShaderError(i, r);
    }
    console.error("PixiJS Error: Could not initialize shader.");
    if (i.getProgramInfoLog(e) !== "") {
      console.warn("PixiJS Warning: gl.getProgramInfoLog()", i.getProgramInfoLog(e));
    }
  }
}
var initLogPrettyShaderError = __esm(() => {
  "use strict";

  __name(logPrettyShaderError, "logPrettyShaderError");
  __name(logProgramError, "logProgramError");
});
