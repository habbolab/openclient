var headTableCodec = { parse: parseHeadTable, make: makeHeadTable };
function parseHheaTable(data, start) {
  var hhea = {};
  var parser = new opentypeParse.Parser(data, start);
  hhea.version = parser.parseVersion();
  hhea.ascender = parser.parseShort();
  hhea.descender = parser.parseShort();
  hhea.lineGap = parser.parseShort();
  hhea.advanceWidthMax = parser.parseUShort();
  hhea.minLeftSideBearing = parser.parseShort();
  hhea.minRightSideBearing = parser.parseShort();
  hhea.xMaxExtent = parser.parseShort();
  hhea.caretSlopeRise = parser.parseShort();
  hhea.caretSlopeRun = parser.parseShort();
  hhea.caretOffset = parser.parseShort();
  parser.relativeOffset += 8;
  hhea.metricDataFormat = parser.parseShort();
  hhea.numberOfHMetrics = parser.parseUShort();
  return hhea;
}
__name(parseHheaTable, "parseHheaTable");
function makeHheaTable(options) {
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
    options,
  );
}
__name(makeHheaTable, "makeHheaTable");
