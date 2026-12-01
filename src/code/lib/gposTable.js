var gposTable = { parse: parseGposTable, make: makeGposTable };
function parseWindowsKernTable(i) {
  var e = {};
  i.skip("uShort");
  var t = i.parseUShort();
  check.argument(t === 0, "Unsupported kern sub-table version.");
  i.skip("uShort", 2);
  var r = i.parseUShort();
  i.skip("uShort", 3);
  for (var a = 0; a < r; a += 1) {
    var s = i.parseUShort();
    var o = i.parseUShort();
    var d = i.parseShort();
    e[s + "," + o] = d;
  }
  return e;
}
__name(parseWindowsKernTable, "parseWindowsKernTable");
function parseMacKernTable(i) {
  var e = {};
  i.skip("uShort");
  var t = i.parseULong();
  if (t > 1) {
    console.warn("Only the first kern subtable is supported.");
  }
  i.skip("uLong");
  var r = i.parseUShort();
  var a = r & 255;
  i.skip("uShort");
  if (a === 0) {
    var s = i.parseUShort();
    i.skip("uShort", 3);
    for (var o = 0; o < s; o += 1) {
      var d = i.parseUShort();
      var c = i.parseUShort();
      var f = i.parseShort();
      e[d + "," + c] = f;
    }
  }
  return e;
}
__name(parseMacKernTable, "parseMacKernTable");
function parseKernTable(i, e) {
  var t = new opentypeParse.Parser(i, e);
  var r = t.parseUShort();
  if (r === 0) return parseWindowsKernTable(t);
  if (r === 1) return parseMacKernTable(t);
  throw new Error("Unsupported kern table version (" + r + ").");
}
__name(parseKernTable, "parseKernTable");
