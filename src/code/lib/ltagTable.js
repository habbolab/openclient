var ltagTable = { make: makeLtagTable, parse: parseLtagTable };
function parseMaxpTable(i, e) {
  var t = {};
  var r = new opentypeParse.Parser(i, e);
  t.version = r.parseVersion();
  t.numGlyphs = r.parseUShort();
  if (t.version === 1) {
    t.maxPoints = r.parseUShort();
    t.maxContours = r.parseUShort();
    t.maxCompositePoints = r.parseUShort();
    t.maxCompositeContours = r.parseUShort();
    t.maxZones = r.parseUShort();
    t.maxTwilightPoints = r.parseUShort();
    t.maxStorage = r.parseUShort();
    t.maxFunctionDefs = r.parseUShort();
    t.maxInstructionDefs = r.parseUShort();
    t.maxStackElements = r.parseUShort();
    t.maxSizeOfInstructions = r.parseUShort();
    t.maxComponentElements = r.parseUShort();
    t.maxComponentDepth = r.parseUShort();
  }
  return t;
}
__name(parseMaxpTable, "parseMaxpTable");
function makeMaxpTable(value) {
  return new table.Table("maxp", [
    { name: "version", type: "FIXED", value: 20480 },
    { name: "numGlyphs", type: "USHORT", value },
  ]);
}
__name(makeMaxpTable, "makeMaxpTable");
