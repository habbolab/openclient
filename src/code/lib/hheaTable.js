var hheaTable = { parse: parseHheaTable, make: makeHheaTable };
function parseHmtxTableAll(i, e, t, r, a) {
  for (var s, o, d = new opentypeParse.Parser(i, e), c = 0; c < r; c += 1) {
    if (c < t) {
      s = d.parseUShort();
      o = d.parseShort();
    }
    var f = a.get(c);
    f.advanceWidth = s;
    f.leftSideBearing = o;
  }
}
__name(parseHmtxTableAll, "parseHmtxTableAll");
function parseHmtxTableOnLowMemory(i, e, t, r, a) {
  i._hmtxTableData = {};
  for (var s, o, d = new opentypeParse.Parser(e, t), c = 0; c < a; c += 1) {
    if (c < r) {
      s = d.parseUShort();
      o = d.parseShort();
    }
    i._hmtxTableData[c] = { advanceWidth: s, leftSideBearing: o };
  }
}
__name(parseHmtxTableOnLowMemory, "parseHmtxTableOnLowMemory");
function parseHmtxTable(i, e, t, r, a, s, o) {
  if (o.lowMemory) {
    parseHmtxTableOnLowMemory(i, e, t, r, a);
  } else {
    parseHmtxTableAll(e, t, r, a, s);
  }
}
__name(parseHmtxTable, "parseHmtxTable");
function makeHmtxTable(i) {
  for (var e = new table.Table("hmtx", []), t = 0; t < i.length; t += 1) {
    var r = i.get(t);
    var a = r.advanceWidth || 0;
    var s = r.leftSideBearing || 0;
    e.fields.push({ name: "advanceWidth_" + t, type: "USHORT", value: a });
    e.fields.push({ name: "leftSideBearing_" + t, type: "SHORT", value: s });
  }
  return e;
}
__name(makeHmtxTable, "makeHmtxTable");
