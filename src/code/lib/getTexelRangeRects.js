function getTexelRangeRects(i, e, t, r, a) {
  i = Math.max(0, i);
  e = Math.min(e, t * r);
  if (i >= e) return 0;
  let s = Math.floor(i / t);
  let o = i - s * t;
  let d = Math.floor(e / t);
  let c = e - d * t;
  if (s === d) {
    a[0].set(o, s, c - o, 1);
    return 1;
  }
  let f = 0;
  let l = s;
  if (o > 0) {
    a[f++].set(o, s, t - o, 1);
    l++;
  }
  if (d > l) {
    a[f++].set(0, l, t, d - l);
  }
  if (c > 0) {
    a[f++].set(0, d, c, 1);
  }
  return f;
}
var initGetTexelRangeRects = __esm(() => {
  "use strict";

  __name(getTexelRangeRects, "getTexelRangeRects");
});
