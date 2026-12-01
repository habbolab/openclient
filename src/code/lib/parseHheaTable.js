var ___tr = { parse: parseHeadTable, make: makeHeadTable };
function parseHheaTable(i, e) {
  var t = {};
  var r = new opentypeParse.Parser(i, e);
  t.version = r.parseVersion();
  t.ascender = r.parseShort();
  t.descender = r.parseShort();
  t.lineGap = r.parseShort();
  t.advanceWidthMax = r.parseUShort();
  t.minLeftSideBearing = r.parseShort();
  t.minRightSideBearing = r.parseShort();
  t.xMaxExtent = r.parseShort();
  t.caretSlopeRise = r.parseShort();
  t.caretSlopeRun = r.parseShort();
  t.caretOffset = r.parseShort();
  r.relativeOffset += 8;
  t.metricDataFormat = r.parseShort();
  t.numberOfHMetrics = r.parseUShort();
  return t;
}
__name(parseHheaTable, "parseHheaTable");
function makeHheaTable(i) {
  return new table.Table(
    "hhea",
    [
      { name: "version", type: "FIXED", value: 65536 },
      { name: "ascender", type: "FWORD", value: 0 },
      { name: "descender", type: "FWORD", value: 0 },
      { name: "lineGap", type: "FWORD", value: 0 },
      { name: "advanceWidthMax", type: "UFWORD", value: 0 },
      { name: "minLeftSideBearing", type: "FWORD", value: 0 },
      { name: "minRightSideBearing", type: "FWORD", value: 0 },
      { name: "xMaxExtent", type: "FWORD", value: 0 },
      { name: "caretSlopeRise", type: "SHORT", value: 1 },
      { name: "caretSlopeRun", type: "SHORT", value: 0 },
      { name: "caretOffset", type: "SHORT", value: 0 },
      { name: "reserved1", type: "SHORT", value: 0 },
      { name: "reserved2", type: "SHORT", value: 0 },
      { name: "reserved3", type: "SHORT", value: 0 },
      { name: "reserved4", type: "SHORT", value: 0 },
      { name: "metricDataFormat", type: "SHORT", value: 0 },
      { name: "numberOfHMetrics", type: "USHORT", value: 0 },
    ],
    i,
  );
}
__name(makeHheaTable, "makeHheaTable");
