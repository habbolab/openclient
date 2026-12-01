function extractInputs(i, e) {
  let t;
  let r = /@in\s+([^;]+);/g;
  for (; (t = r.exec(i)) !== null;) e.push(t[1]);
}
function compileInputs(i, e, t = false) {
  let r = [];
  extractInputs(e, r);
  i.forEach((d) => {
    if (d.header) {
      extractInputs(d.header, r);
    }
  });
  let a = r;
  if (t) {
    a.sort();
  }
  let s = a.map((d, c) => `       @location(${c}) ${d},`).join(`
`);
  let o = e.replace(/@in\s+[^;]+;\s*/g, "");
  o = o.replace(
    "{{in}}",
    `
${s}
`,
  );
  return o;
}
var initExtractInputs = __esm(() => {
  "use strict";

  __name(extractInputs, "extractInputs");
  __name(compileInputs, "compileInputs");
});
