var os2Table = {
  parse: parseOS2Table,
  make: makeOS2Table,
  unicodeRanges: unicodeRanges,
  getUnicodeRange: getUnicodeRange,
};
function parsePostTable(data, start) {
  var post = {};
  var parser = new opentypeParse.Parser(data, start);
  switch (
    ((post.version = parser.parseVersion()),
    (post.italicAngle = parser.parseFixed()),
    (post.underlinePosition = parser.parseShort()),
    (post.underlineThickness = parser.parseShort()),
    (post.isFixedPitch = parser.parseULong()),
    (post.minMemType42 = parser.parseULong()),
    (post.maxMemType42 = parser.parseULong()),
    (post.minMemType1 = parser.parseULong()),
    (post.maxMemType1 = parser.parseULong()),
    post.version)
  ) {
    case 1:
      post.names = standardNames.slice();
      break;
    case 2:
      post.numberOfGlyphs = parser.parseUShort();
      post.glyphNameIndex = new Array(post.numberOfGlyphs);
      for (var i = 0; i < post.numberOfGlyphs; i++) post.glyphNameIndex[i] = parser.parseUShort();
      post.names = [];
      for (var nameIndex = 0; nameIndex < post.numberOfGlyphs; nameIndex++)
        if (post.glyphNameIndex[nameIndex] >= standardNames.length) {
          var nameLength = parser.parseChar();
          post.names.push(parser.parseString(nameLength));
        }
      break;
    case 2.5:
      post.numberOfGlyphs = parser.parseUShort();
      post.offset = new Array(post.numberOfGlyphs);
      for (var offsetIndex = 0; offsetIndex < post.numberOfGlyphs; offsetIndex++)
        post.offset[offsetIndex] = parser.parseChar();
      break;
  }
  return post;
}
__name(parsePostTable, "parsePostTable");
function makePostTable() {
  return new table.Table("post", [
    { name: "version", type: "FIXED", value: 196608 },
    { name: "italicAngle", type: "FIXED", value: 0 },
    { name: "underlinePosition", type: "FWORD", value: 0 },
    { name: "underlineThickness", type: "FWORD", value: 0 },
    { name: "isFixedPitch", type: "ULONG", value: 0 },
    { name: "minMemType42", type: "ULONG", value: 0 },
    { name: "maxMemType42", type: "ULONG", value: 0 },
    { name: "minMemType1", type: "ULONG", value: 0 },
    { name: "maxMemType1", type: "ULONG", value: 0 },
  ]);
}
__name(makePostTable, "makePostTable");
