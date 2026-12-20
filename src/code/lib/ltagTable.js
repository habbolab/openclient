var ltagTable = { make: makeLtagTable, parse: parseLtagTable };
function parseMaxpTable(data, start) {
  var maxp = {};
  var parser = new opentypeParse.Parser(data, start);
  maxp.version = parser.parseVersion();
  maxp.numGlyphs = parser.parseUShort();
  if (maxp.version === 1) {
    maxp.maxPoints = parser.parseUShort();
    maxp.maxContours = parser.parseUShort();
    maxp.maxCompositePoints = parser.parseUShort();
    maxp.maxCompositeContours = parser.parseUShort();
    maxp.maxZones = parser.parseUShort();
    maxp.maxTwilightPoints = parser.parseUShort();
    maxp.maxStorage = parser.parseUShort();
    maxp.maxFunctionDefs = parser.parseUShort();
    maxp.maxInstructionDefs = parser.parseUShort();
    maxp.maxStackElements = parser.parseUShort();
    maxp.maxSizeOfInstructions = parser.parseUShort();
    maxp.maxComponentElements = parser.parseUShort();
    maxp.maxComponentDepth = parser.parseUShort();
  }
  return maxp;
}
__name(parseMaxpTable, "parseMaxpTable");
function makeMaxpTable(value) {
  return new table.Table("maxp", [
    { name: "version", type: "FIXED", value: 20480 },
    { name: "numGlyphs", type: "USHORT", value },
  ]);
}
__name(makeMaxpTable, "makeMaxpTable");
