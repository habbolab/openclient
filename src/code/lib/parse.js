function parse(pathData) {
  let segments = [];
  pathData.replace(__k_r, (match, command, argsText) => {
    let lowerCommand = command.toLowerCase();
    let segmentCommand = command;
    let values = parseValues(argsText);
    for (
      lowerCommand === "m" &&
      values.length > 2 &&
      (segments.push([segmentCommand, ...values.splice(0, 2)]),
      (lowerCommand = "l"),
      (segmentCommand = segmentCommand === "m" ? "l" : "L"));
      ;
    ) {
      if (values.length === segmentArgCounts[lowerCommand]) {
        segments.push([segmentCommand, ...values]);
        return "";
      }
      if (values.length < segmentArgCounts[lowerCommand]) throw new Error("malformed path data");
      segments.push([segmentCommand, ...values.splice(0, segmentArgCounts[lowerCommand])]);
    }
  });
  return segments;
}
function parseValues(text) {
  let matches = text.match(__R_r);
  return matches ? matches.map(Number) : [];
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
