function getFromCache(i, e, t, r, a) {
  let s = t[i];
  if (typeof s != "number") {
    s = a(i, e, r) + e;
    t[i] = s;
  }
  return s;
}
function wordWrap(i, e, t, r, a, s, o) {
  let context = t.getContext("2d", measureContextSettings);
  context.font = e._fontString;
  let c = 0;
  let f = "";
  let l = [];
  let b = Object.create(null);
  let { letterSpacing: _, whiteSpace: u } = e;
  let p = collapseSpaces(u);
  let m = collapseNewlines(u);
  let v = !p;
  let w = e.wordWrapWidth + _;
  let I = tokenize(i);
  for (let i = 0; i < I.length; i++) {
    let T = I[i];
    if (isNewline(T)) {
      if (!m) {
        l.push(trimRight(f));
        v = !p;
        f = "";
        c = 0;
        continue;
      }
      T = " ";
    }
    if (p) {
      let S = isBreakingSpace(T);
      let V = isBreakingSpace(f[f.length - 1]);
      if (S && V) continue;
    }
    let fromCache = getFromCache(T, _, b, context, r);
    if (fromCache > w) {
      if ((f !== "" && (l.push(trimRight(f)), (f = ""), (c = 0)), a(T, e.breakWords))) {
        let characterGroups = getCharacterGroups(T, e.breakWords, o, s);
        for (let V of characterGroups) {
          let fromCache = getFromCache(V, _, b, context, r);
          if (fromCache + c > w) {
            l.push(trimRight(f));
            v = false;
            f = "";
            c = 0;
          }
          f += V;
          c += fromCache;
        }
      } else {
        if (f.length > 0) {
          l.push(trimRight(f));
          f = "";
          c = 0;
        }
        l.push(trimRight(T));
        v = false;
        f = "";
        c = 0;
      }
    } else {
      if (fromCache + c > w) {
        v = false;
        l.push(trimRight(f));
        f = "";
        c = 0;
      }
      if (f.length > 0 || !isBreakingSpace(T) || v) {
        f += T;
        c += fromCache;
      }
    }
  }
  let C = trimRight(f);
  if (C.length > 0) {
    l.push(C);
  }
  return l.join(`
`);
}
var measureContextSettings;
var initWordWrap = __esm(() => {
  "use strict";

  initIsNewline();
  measureContextSettings = { willReadFrequently: true };
  __name(getFromCache, "getFromCache");
  __name(wordWrap, "wordWrap");
});
