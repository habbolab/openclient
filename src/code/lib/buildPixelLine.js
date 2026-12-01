function buildPixelLine(i, e, t, r) {
  let a = 1e-4;
  if (i.length === 0) return;
  let s = i[0];
  let o = i[1];
  let d = i[i.length - 2];
  let c = i[i.length - 1];
  let f = e || (Math.abs(s - d) < a && Math.abs(o - c) < a);
  let l = t;
  let b = i.length / 2;
  let _ = l.length / 2;
  for (let u = 0; u < b; u++) {
    l.push(i[u * 2]);
    l.push(i[u * 2 + 1]);
  }
  for (let u = 0; u < b - 1; u++) r.push(_ + u, _ + u + 1);
  if (f) {
    r.push(_ + b - 1, _);
  }
}
var initBuildPixelLine = __esm(() => {
  "use strict";

  __name(buildPixelLine, "buildPixelLine");
});
