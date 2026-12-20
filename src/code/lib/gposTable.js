var gposTable = { parse: parseGposTable, make: makeGposTable };
function parseWindowsKernTable(parser) {
  var pairs = {};
  parser.skip("uShort");
  var version = parser.parseUShort();
  check.argument(version === 0, "Unsupported kern sub-table version.");
  parser.skip("uShort", 2);
  var pairCount = parser.parseUShort();
  parser.skip("uShort", 3);
  for (var pairIndex = 0; pairIndex < pairCount; pairIndex += 1) {
    var leftGlyph = parser.parseUShort();
    var rightGlyph = parser.parseUShort();
    var value = parser.parseShort();
    pairs[leftGlyph + "," + rightGlyph] = value;
  }
  return pairs;
}
__name(parseWindowsKernTable, "parseWindowsKernTable");
function parseMacKernTable(parser) {
  var pairs = {};
  parser.skip("uShort");
  var tableCount = parser.parseULong();
  if (tableCount > 1) {
    console.warn("Only the first kern subtable is supported.");
  }
  parser.skip("uLong");
  var coverage = parser.parseUShort();
  var format = coverage & 255;
  parser.skip("uShort");
  if (format === 0) {
    var pairCount = parser.parseUShort();
    parser.skip("uShort", 3);
    for (var pairIndex = 0; pairIndex < pairCount; pairIndex += 1) {
      var leftGlyph = parser.parseUShort();
      var rightGlyph = parser.parseUShort();
      var value = parser.parseShort();
      pairs[leftGlyph + "," + rightGlyph] = value;
    }
  }
  return pairs;
}
__name(parseMacKernTable, "parseMacKernTable");
function parseKernTable(data, start) {
  var parser = new opentypeParse.Parser(data, start);
  var version = parser.parseUShort();
  if (version === 0) return parseWindowsKernTable(parser);
  if (version === 1) return parseMacKernTable(parser);
  throw new Error("Unsupported kern table version (" + version + ").");
}
__name(parseKernTable, "parseKernTable");
