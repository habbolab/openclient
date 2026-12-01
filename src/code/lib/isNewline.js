function isNewline(i) {
  return typeof i != "string" ? false : newlines.has(i.charCodeAt(0));
}
function isBreakingSpace(i, e) {
  return typeof i != "string" ? false : breakingSpaces.has(i.charCodeAt(0));
}
function isBreakAfterChar(i) {
  return typeof i != "string" ? false : breakAfterChars.has(i.charCodeAt(0));
}
function collapseSpaces(i) {
  return i === "normal" || i === "pre-line";
}
function collapseNewlines(i) {
  return i === "normal";
}
function trimRight(i) {
  if (typeof i != "string") return "";
  let e = i.length - 1;
  for (; e >= 0 && isBreakingSpace(i[e]);) e--;
  return e < i.length - 1 ? i.slice(0, e + 1) : i;
}
function tokenize(i) {
  let e = [];
  let t = [];
  if (typeof i != "string") return e;
  for (let r = 0; r < i.length; r++) {
    let a = i[r];
    let s = i[r + 1];
    if (isBreakingSpace(a, s) || isNewline(a)) {
      if (t.length > 0) {
        e.push(t.join(""));
        t.length = 0;
      }
      if (
        a === "\r" &&
        s ===
          `
`
      ) {
        e.push(`\r
`);
        r++;
      } else {
        e.push(a);
      }
      continue;
    }
    t.push(a);
    if (isBreakAfterChar(a) && s && !isBreakingSpace(s) && !isNewline(s)) {
      e.push(t.join(""));
      t.length = 0;
    }
  }
  if (t.length > 0) {
    e.push(t.join(""));
  }
  return e;
}
function getCharacterGroups(i, e, t, r) {
  let a = t(i);
  let s = [];
  for (let o = 0; o < a.length; o++) {
    let d = a[o];
    let c = d;
    let f = 1;
    for (; a[o + f];) {
      let l = a[o + f];
      if (!r(c, l, i, o, e)) {
        d += l;
        c = l;
        f++;
      } else break;
    }
    o += f - 1;
    s.push(d);
  }
  return s;
}
var newlineCodes;
var newlines;
var breakingSpaceCodes;
var breakingSpaces;
var collapsibleSpaceCodes;
var collapsibleSpaces;
var ___ur;
var breakAfterChars;
var newlineSplitRegex;
var newlineRegex;
var initIsNewline = __esm(() => {
  "use strict";

  newlineCodes = [10, 13];
  newlines = new Set(newlineCodes);
  breakingSpaceCodes = [9, 32, 8192, 8193, 8194, 8195, 8196, 8197, 8198, 8200, 8201, 8202, 8287, 12288];
  breakingSpaces = new Set(breakingSpaceCodes);
  collapsibleSpaceCodes = [9, 32];
  collapsibleSpaces = new Set(collapsibleSpaceCodes);
  ___ur = [45, 8208, 8211, 8212, 173];
  breakAfterChars = new Set(___ur);
  newlineSplitRegex = /(\r\n|\r|\n)/;
  newlineRegex = /(?:\r\n|\r|\n)/;
  __name(isNewline, "isNewline");
  __name(isBreakingSpace, "isBreakingSpace");
  __name(isBreakAfterChar, "isBreakAfterChar");
  __name(collapseSpaces, "collapseSpaces");
  __name(collapseNewlines, "collapseNewlines");
  __name(trimRight, "trimRight");
  __name(tokenize, "tokenize");
  __name(getCharacterGroups, "getCharacterGroups");
});
