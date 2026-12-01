var cffTable = { parse: parseCFFTable, make: makeCFFTable };
function parseHeadTable(i, e) {
  var t = {};
  var r = new opentypeParse.Parser(i, e);
  t.version = r.parseVersion();
  t.fontRevision = Math.round(r.parseFixed() * 1e3) / 1e3;
  t.checkSumAdjustment = r.parseULong();
  t.magicNumber = r.parseULong();
  check.argument(t.magicNumber === 1594834165, "Font header has wrong magic number.");
  t.flags = r.parseUShort();
  t.unitsPerEm = r.parseUShort();
  t.created = r.parseLongDateTime();
  t.modified = r.parseLongDateTime();
  t.xMin = r.parseShort();
  t.yMin = r.parseShort();
  t.xMax = r.parseShort();
  t.yMax = r.parseShort();
  t.macStyle = r.parseUShort();
  t.lowestRecPPEM = r.parseUShort();
  t.fontDirectionHint = r.parseShort();
  t.indexToLocFormat = r.parseShort();
  t.glyphDataFormat = r.parseShort();
  return t;
}
__name(parseHeadTable, "parseHeadTable");
function makeHeadTable(i) {
  var e = Math.round(new Date().getTime() / 1e3) + 2082844800;
  var t = e;
  if (i.createdTimestamp) {
    t = i.createdTimestamp + 2082844800;
  }
  return new table.Table(
    "head",
    [
      { name: "version", type: "FIXED", value: 65536 },
      { name: "fontRevision", type: "FIXED", value: 65536 },
      { name: "checkSumAdjustment", type: "ULONG", value: 0 },
      { name: "magicNumber", type: "ULONG", value: 1594834165 },
      { name: "flags", type: "USHORT", value: 0 },
      { name: "unitsPerEm", type: "USHORT", value: 1e3 },
      { name: "created", type: "LONGDATETIME", value: t },
      { name: "modified", type: "LONGDATETIME", value: e },
      { name: "xMin", type: "SHORT", value: 0 },
      { name: "yMin", type: "SHORT", value: 0 },
      { name: "xMax", type: "SHORT", value: 0 },
      { name: "yMax", type: "SHORT", value: 0 },
      { name: "macStyle", type: "USHORT", value: 0 },
      { name: "lowestRecPPEM", type: "USHORT", value: 0 },
      { name: "fontDirectionHint", type: "SHORT", value: 2 },
      { name: "indexToLocFormat", type: "SHORT", value: 0 },
      { name: "glyphDataFormat", type: "SHORT", value: 0 },
    ],
    i,
  );
}
__name(makeHeadTable, "makeHeadTable");
