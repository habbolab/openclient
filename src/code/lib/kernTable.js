var kernTable = { parse: parseKernTable };
function parseLocaTable(i, e, t, r) {
  for (var a = new opentypeParse.Parser(i, e), s = r ? a.parseUShort : a.parseULong, o = [], d = 0; d < t + 1; d += 1) {
    var c = s.call(a);
    if (r) {
      c *= 2;
    }
    o.push(c);
  }
  return o;
}
__name(parseLocaTable, "parseLocaTable");
