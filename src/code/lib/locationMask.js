function locationMask(i) {
  let e = 0;
  let t;
  for (; (t = __qtt.exec(i)) !== null;) e |= 1 << parseInt(t[1], 10);
  __qtt.lastIndex = 0;
  return e;
}
function extractFragmentOutputMaskFromGpuProgram({ source: i, entryPoint: e }) {
  if (!e) return null;
  let t = stripShaderComments(i);
  let r = new RegExp(`fn\\s+${e}\\s*\\(`).exec(t);
  if (!r) return null;
  let a = 1;
  let n = r.index + r[0].length;
  for (; n < t.length && a > 0;) {
    let l = t[n++];
    if (l === "(") {
      a++;
    } else {
      if (l === ")") {
        a--;
      }
    }
  }
  let index = t.indexOf("{", n);
  if (index === -1) return null;
  let d = t.substring(n, index).trim();
  if (!d.startsWith("->")) return 0;
  let c = d.substring(2).trim();
  if (c.startsWith("@builtin")) return 0;
  if (c.startsWith("@location")) return locationMask(c);
  if (!/^\w+$/.test(c)) return null;
  let f = new RegExp(`struct\\s+${c}\\s*\\{([^}]*)\\}`).exec(t);
  return f ? locationMask(f[1]) : null;
}
var __qtt;
var __ert = __esm(() => {
  "use strict";

  __Gde();
  __qtt = /@location\(\s*(\d+)\s*\)/g;
  __name(locationMask, "locationMask");
  __name(extractFragmentOutputMaskFromGpuProgram, "extractFragmentOutputMaskFromGpuProgram");
});
