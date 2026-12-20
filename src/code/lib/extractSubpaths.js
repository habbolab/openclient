function extractSubpaths(i) {
  return i.split(/(?=[Mm])/).filter((r) => r.trim().length > 0);
}
function calculatePathArea(i) {
  let e = i.match(/[-+]?[0-9]*\.?[0-9]+/g);
  if (!e || e.length < 4) return 0;
  let t = e.map(Number);
  let r = [];
  let a = [];
  for (let i = 0; i < t.length; i += 2)
    if (i + 1 < t.length) {
      r.push(t[i]);
      a.push(t[i + 1]);
    }
  if (r.length === 0 || a.length === 0) return 0;
  let s = Math.min(...r);
  let o = Math.max(...r);
  let d = Math.min(...a);
  let c = Math.max(...a);
  return (o - s) * (c - d);
}
function appendSVGPath(i, e) {
  let graphicsPath = new GraphicsPath(i, false);
  for (let r of graphicsPath.instructions) e.instructions.push(r);
}
var initExtractSubpaths = __esm(() => {
  "use strict";

  initGraphicsPath();
  __name(extractSubpaths, "extractSubpaths");
  __name(calculatePathArea, "calculatePathArea");
  __name(appendSVGPath, "appendSVGPath");
});
