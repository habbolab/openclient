function logPrettyShaderError(gl, shader) {
  let shaderSource = gl.getShaderSource(shader);
  if (shaderSource === null) {
    console.error("PixiJS Error: Could not retrieve shader source (WebGL context may be lost).");
    return;
  }
  let sourceLines = shaderSource
    .split(
      `
`,
    )
    .map((line, lineNumber) => `${lineNumber}: ${line}`);
  let shaderInfoLog = gl.getShaderInfoLog(shader) ?? "";
  let logLines = shaderInfoLog.split(`
`);
  let seenLines = {};
  let errorLines = logLines
    .map((logLine) => parseFloat(logLine.replace(/^ERROR\: 0\:([\d]+)\:.*$/, "$1")))
    .filter((lineNumber) => (lineNumber && !seenLines[lineNumber] ? ((seenLines[lineNumber] = true), true) : false));
  let consoleArgs = [""];
  errorLines.forEach((lineNumber) => {
    sourceLines[lineNumber - 1] = `%c${sourceLines[lineNumber - 1]}%c`;
    consoleArgs.push("background: #FF0000; color:#FFFFFF; font-size: 10px", "font-size: 10px");
  });
  let formattedSource = sourceLines.join(`
`);
  consoleArgs[0] = formattedSource;
  console.error(shaderInfoLog);
  console.groupCollapsed("click to view full shader code");
  console.warn(...consoleArgs);
  console.groupEnd();
}
function logProgramError(gl, program, vertexShader, fragmentShader) {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.getShaderParameter(vertexShader, gl.COMPILE_STATUS)) {
      logPrettyShaderError(gl, vertexShader);
    }
    if (!gl.getShaderParameter(fragmentShader, gl.COMPILE_STATUS)) {
      logPrettyShaderError(gl, fragmentShader);
    }
    console.error("PixiJS Error: Could not initialize shader.");
    if (gl.getProgramInfoLog(program) !== "") {
      console.warn("PixiJS Warning: gl.getProgramInfoLog()", gl.getProgramInfoLog(program));
    }
  }
}
var initLogPrettyShaderError = __esm(() => {
  "use strict";

  __name(logPrettyShaderError, "logPrettyShaderError");
  __name(logProgramError, "logProgramError");
});
