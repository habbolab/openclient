function extractOutputs(i, e) {
  let t;
  let r = /@out\s+([^;]+);/g;
  for (; (t = r.exec(i)) !== null;) e.push(t[1]);
}
function extractVariableName(i) {
  let t = /\b(\w+)\s*:/g.exec(i);
  return t ? t[1] : "";
}
function stripVariable(i) {
  let e = /@.*?\s+/g;
  return i.replace(e, "");
}
function compileOutputs(i, e) {
  let t = [];
  extractOutputs(e, t);
  i.forEach((c) => {
    if (c.header) {
      extractOutputs(c.header, t);
    }
  });
  let r = 0;
  let a = t.sort().map((c) => (c.indexOf("builtin") > -1 ? c : `@location(${r++}) ${c}`)).join(`,
`);
  let s = t.sort().map((c) => `       var ${stripVariable(c)};`).join(`
`);
  let o = `return VSOutput(
            ${t.sort().map((c) => ` ${extractVariableName(c)}`).join(`,
`)});`;
  let d = e.replace(/@out\s+[^;]+;\s*/g, "");
  d = d.replace(
    "{{struct}}",
    `
${a}
`,
  );
  d = d.replace(
    "{{start}}",
    `
${s}
`,
  );
  d = d.replace(
    "{{return}}",
    `
${o}
`,
  );
  return d;
}
var initExtractOutputs = __esm(() => {
  "use strict";

  __name(extractOutputs, "extractOutputs");
  __name(extractVariableName, "extractVariableName");
  __name(stripVariable, "stripVariable");
  __name(compileOutputs, "compileOutputs");
});
