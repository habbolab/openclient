function processX(i, e, t, r, a) {
  let s = e[t];
  for (let o = 0; o < s.length; o++) {
    let d = s[o];
    if (t < e.length - 1) {
      processX(i.replace(r[t], d), e, t + 1, r, a);
    } else {
      a.push(i.replace(r[t], d));
    }
  }
}
function createStringVariations(i) {
  let e = /\{(.*?)\}/g;
  let t = i.match(e);
  let r = [];
  if (t) {
    let a = [];
    t.forEach((s) => {
      let o = s.substring(1, s.length - 1).split(",");
      a.push(o);
    });
    processX(i, a, 0, t, r);
  } else r.push(i);
  return r;
}
var initProcessX = __esm(() => {
  "use strict";

  __name(processX, "processX");
  __name(createStringVariations, "createStringVariations");
});
