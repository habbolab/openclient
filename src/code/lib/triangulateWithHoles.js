function triangulateWithHoles(i, e, t, r, a, s, o) {
  let d = earcutDefault(i, e, 2);
  if (!d) return;
  for (let i = 0; i < d.length; i += 3) {
    s[o++] = d[i] + a;
    s[o++] = d[i + 1] + a;
    s[o++] = d[i + 2] + a;
  }
  let c = a * r;
  for (let f = 0; f < i.length; f += 2) {
    t[c] = i[f];
    t[c + 1] = i[f + 1];
    c += r;
  }
}
var initTriangulateWithHoles = __esm(() => {
  "use strict";

  initEarcutDefault();
  __name(triangulateWithHoles, "triangulateWithHoles");
});
