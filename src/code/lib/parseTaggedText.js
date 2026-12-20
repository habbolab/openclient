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
  let tagStyles = e.tagStyles;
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
      let index = i.indexOf(">", d);
      if (index === -1) {
        o += c;
        d++;
        continue;
      }
      let index2 = i.indexOf("<", d + 1);
      if (index2 !== -1 && index2 < index) {
        o += c;
        d++;
        continue;
      }
      let b = i.slice(d + 1, index);
      if (b.startsWith("/")) {
        let _ = b.slice(1).trim();
        if (s.length > 0 && s[s.length - 1] === _) {
          if (o.length > 0) {
            t.push({ text: o, style: a[a.length - 1] });
            o = "";
          }
          a.pop();
          s.pop();
          d = index + 1;
          continue;
        } else {
          o += i.slice(d, index + 1);
          d = index + 1;
          continue;
        }
      } else {
        let _ = b.trim();
        if (tagStyles[_]) {
          if (o.length > 0) {
            t.push({ text: o, style: a[a.length - 1] });
            o = "";
          }
          let u = a[a.length - 1];
          let mergedStyle = createMergedStyle(u, tagStyles[_]);
          a.push(mergedStyle);
          s.push(_);
          d = index + 1;
          continue;
        } else {
          o += i.slice(d, index + 1);
          d = index + 1;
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
