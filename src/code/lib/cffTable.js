var cffTable = { parse: parseCFFTable, make: makeCFFTable };
function parseHeadTable(data, start) {
  var headTable = {};
  var parser = new opentypeParse.Parser(data, start);
  headTable.version = parser.parseVersion();
  headTable.fontRevision = Math.round(parser.parseFixed() * 1e3) / 1e3;
  headTable.checkSumAdjustment = parser.parseULong();
  headTable.magicNumber = parser.parseULong();
  check.argument(headTable.magicNumber === 1594834165, "Font header has wrong magic number.");
  headTable.flags = parser.parseUShort();
  headTable.unitsPerEm = parser.parseUShort();
  headTable.created = parser.parseLongDateTime();
  headTable.modified = parser.parseLongDateTime();
  headTable.xMin = parser.parseShort();
  headTable.yMin = parser.parseShort();
  headTable.xMax = parser.parseShort();
  headTable.yMax = parser.parseShort();
  headTable.macStyle = parser.parseUShort();
  headTable.lowestRecPPEM = parser.parseUShort();
  headTable.fontDirectionHint = parser.parseShort();
  headTable.indexToLocFormat = parser.parseShort();
  headTable.glyphDataFormat = parser.parseShort();
  return headTable;
}
__name(parseHeadTable, "parseHeadTable");
function makeHeadTable(options) {
  var nowTimestamp = Math.round(new Date().getTime() / 1e3) + 2082844800;
  var createdTimestamp = nowTimestamp;
  if (options.createdTimestamp) {
    createdTimestamp = options.createdTimestamp + 2082844800;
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
      { name: "created", type: "LONGDATETIME", value: createdTimestamp },
      { name: "modified", type: "LONGDATETIME", value: nowTimestamp },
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
    options,
  );
}
__name(makeHeadTable, "makeHeadTable");
