var os2Table = {
  parse: parseOS2Table,
  make: makeOS2Table,
  unicodeRanges: unicodeRanges,
  getUnicodeRange: getUnicodeRange,
};
function parsePostTable(i, e) {
  var t = {};
  var r = new opentypeParse.Parser(i, e);
  switch (
    ((t.version = r.parseVersion()),
    (t.italicAngle = r.parseFixed()),
    (t.underlinePosition = r.parseShort()),
    (t.underlineThickness = r.parseShort()),
    (t.isFixedPitch = r.parseULong()),
    (t.minMemType42 = r.parseULong()),
    (t.maxMemType42 = r.parseULong()),
    (t.minMemType1 = r.parseULong()),
    (t.maxMemType1 = r.parseULong()),
    t.version)
  ) {
    case 1:
      t.names = standardNames.slice();
      break;
    case 2:
      t.numberOfGlyphs = r.parseUShort();
      t.glyphNameIndex = new Array(t.numberOfGlyphs);
      for (var a = 0; a < t.numberOfGlyphs; a++) t.glyphNameIndex[a] = r.parseUShort();
      t.names = [];
      for (var s = 0; s < t.numberOfGlyphs; s++)
        if (t.glyphNameIndex[s] >= standardNames.length) {
          var o = r.parseChar();
          t.names.push(r.parseString(o));
        }
      break;
    case 2.5:
      t.numberOfGlyphs = r.parseUShort();
      t.offset = new Array(t.numberOfGlyphs);
      for (var d = 0; d < t.numberOfGlyphs; d++) t.offset[d] = r.parseChar();
      break;
  }
  return t;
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
