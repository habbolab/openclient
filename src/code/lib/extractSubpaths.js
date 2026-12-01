function extractSubpaths(i) {
  return i.split(/(?=[Mm])/).filter((r) => r.trim().length > 0);
}
function calculatePathArea(i) {
  let e = i.match(/[-+]?[0-9]*\.?[0-9]+/g);
  if (!e || e.length < 4) return 0;
  let t = e.map(Number);
  let r = [];
  let a = [];
  for (let l = 0; l < t.length; l += 2)
    if (l + 1 < t.length) {
      r.push(t[l]);
      a.push(t[l + 1]);
    }
  if (r.length === 0 || a.length === 0) return 0;
  let s = Math.min(...r);
  let o = Math.max(...r);
  let d = Math.min(...a);
  let c = Math.max(...a);
  return (o - s) * (c - d);
}
function appendSVGPath(i, e) {
  let t = new GraphicsPath(i, false);
  for (let r of t.instructions) e.instructions.push(r);
}
var initExtractSubpaths = __esm(() => {
  "use strict";

  initGraphicsPath();
  __name(extractSubpaths, "extractSubpaths");
  __name(calculatePathArea, "calculatePathArea");
  __name(appendSVGPath, "appendSVGPath");
});
