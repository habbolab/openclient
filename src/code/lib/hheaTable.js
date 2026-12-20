var hheaTable = { parse: parseHheaTable, make: makeHheaTable };
function parseHmtxTableAll(data, start, numberOfHMetrics, numGlyphs, glyphs) {
  for (
    var advanceWidth, leftSideBearing, parser = new opentypeParse.Parser(data, start), glyphIndex = 0;
    glyphIndex < numGlyphs;
    glyphIndex += 1
  ) {
    if (glyphIndex < numberOfHMetrics) {
      advanceWidth = parser.parseUShort();
      leftSideBearing = parser.parseShort();
    }
    var glyph = glyphs.get(glyphIndex);
    glyph.advanceWidth = advanceWidth;
    glyph.leftSideBearing = leftSideBearing;
  }
}
__name(parseHmtxTableAll, "parseHmtxTableAll");
function parseHmtxTableOnLowMemory(font, data, start, numberOfHMetrics, numGlyphs) {
  font._hmtxTableData = {};
  for (
    var advanceWidth, leftSideBearing, parser = new opentypeParse.Parser(data, start), glyphIndex = 0;
    glyphIndex < numGlyphs;
    glyphIndex += 1
  ) {
    if (glyphIndex < numberOfHMetrics) {
      advanceWidth = parser.parseUShort();
      leftSideBearing = parser.parseShort();
    }
    font._hmtxTableData[glyphIndex] = { advanceWidth, leftSideBearing };
  }
}
__name(parseHmtxTableOnLowMemory, "parseHmtxTableOnLowMemory");
function parseHmtxTable(font, data, start, numberOfHMetrics, numGlyphs, glyphs, options) {
  if (options.lowMemory) {
    parseHmtxTableOnLowMemory(font, data, start, numberOfHMetrics, numGlyphs);
  } else {
    parseHmtxTableAll(data, start, numberOfHMetrics, numGlyphs, glyphs);
  }
}
__name(parseHmtxTable, "parseHmtxTable");
function makeHmtxTable(glyphs) {
  for (var hmtx = new table.Table("hmtx", []), glyphIndex = 0; glyphIndex < glyphs.length; glyphIndex += 1) {
    var glyph = glyphs.get(glyphIndex);
    var advanceWidth = glyph.advanceWidth || 0;
    var leftSideBearing = glyph.leftSideBearing || 0;
    hmtx.fields.push({ name: "advanceWidth_" + glyphIndex, type: "USHORT", value: advanceWidth });
    hmtx.fields.push({ name: "leftSideBearing_" + glyphIndex, type: "SHORT", value: leftSideBearing });
  }
  return hmtx;
}
__name(makeHmtxTable, "makeHmtxTable");
