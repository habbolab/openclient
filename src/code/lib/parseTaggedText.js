function hasTagStyles(i) {
  return !!i.tagStyles && Object.keys(i.tagStyles).length > 0;
}
function hasTagMarkup(i) {
  return i.includes("<");
}
function createMergedStyle(i, e) {
  return i.clone().assign(e);
}
function parseTaggedText(i, e) {
  let t = [];
  let r = e.tagStyles;
  if (!hasTagStyles(e) || !hasTagMarkup(i)) {
    t.push({ text: i, style: e });
    return t;
  }
  let a = [e];
  let s = [];
  let o = "";
  let d = 0;
  for (; d < i.length;) {
    let c = i[d];
    if (c === "<") {
      let f = i.indexOf(">", d);
      if (f === -1) {
        o += c;
        d++;
        continue;
      }
      let l = i.indexOf("<", d + 1);
      if (l !== -1 && l < f) {
        o += c;
        d++;
        continue;
      }
      let b = i.slice(d + 1, f);
      if (b.startsWith("/")) {
        let _ = b.slice(1).trim();
        if (s.length > 0 && s[s.length - 1] === _) {
          if (o.length > 0) {
            t.push({ text: o, style: a[a.length - 1] });
            o = "";
          }
          a.pop();
          s.pop();
          d = f + 1;
          continue;
        } else {
          o += i.slice(d, f + 1);
          d = f + 1;
          continue;
        }
      } else {
        let _ = b.trim();
        if (r[_]) {
          if (o.length > 0) {
            t.push({ text: o, style: a[a.length - 1] });
            o = "";
          }
          let u = a[a.length - 1];
          let p = createMergedStyle(u, r[_]);
          a.push(p);
          s.push(_);
          d = f + 1;
          continue;
        } else {
          o += i.slice(d, f + 1);
          d = f + 1;
          continue;
        }
      }
    } else {
      o += c;
      d++;
    }
  }
  if (o.length > 0) {
    t.push({ text: o, style: a[a.length - 1] });
  }
  return t;
}
var initParseTaggedText = __esm(() => {
  "use strict";

  __name(hasTagStyles, "hasTagStyles");
  __name(hasTagMarkup, "hasTagMarkup");
  __name(createMergedStyle, "createMergedStyle");
  __name(parseTaggedText, "parseTaggedText");
});
