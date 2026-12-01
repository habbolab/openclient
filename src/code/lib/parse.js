function parse(i) {
  let e = [];
  i.replace(__k_r, (t, r, a) => {
    let s = r.toLowerCase();
    let o = r;
    let d = parseValues(a);
    for (s === "m" && d.length > 2 && (e.push([o, ...d.splice(0, 2)]), (s = "l"), (o = o === "m" ? "l" : "L")); ;) {
      if (d.length === segmentArgCounts[s]) {
        e.push([o, ...d]);
        return "";
      }
      if (d.length < segmentArgCounts[s]) throw new Error("malformed path data");
      e.push([o, ...d.splice(0, segmentArgCounts[s])]);
    }
  });
  return e;
}
function parseValues(i) {
  let e = i.match(__R_r);
  return e ? e.map(Number) : [];
}
var segmentArgCounts;
var __k_r;
var __R_r;
var initParse = __esm(() => {
  "use strict";

  segmentArgCounts = { a: 7, c: 6, h: 1, l: 2, m: 2, q: 4, s: 4, t: 2, v: 1, z: 0 };
  __k_r = /([astvzqmhlc])([^astvzqmhlc]*)/gi;
  __R_r = /-?[0-9]*\.?[0-9]+(?:e[-+]?\d+)?/gi;
  __name(parse, "parse");
  __name(parseValues, "parseValues");
});
