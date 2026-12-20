var kernTable = { parse: parseKernTable };
function parseLocaTable(dataView, start, numGlyphs, isShortFormat) {
  for (
    var parser = new opentypeParse.Parser(dataView, start),
      readOffset = isShortFormat ? parser.parseUShort : parser.parseULong,
      offsets = [],
      glyphIndex = 0;
    glyphIndex < numGlyphs + 1;
    glyphIndex += 1
  ) {
    var offset = readOffset.call(parser);
    if (isShortFormat) {
      offset *= 2;
    }
    offsets.push(offset);
  }
  return offsets;
}
__name(parseLocaTable, "parseLocaTable");
