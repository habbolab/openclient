var fvarTable = { make: makeFvarTable, parse: parseFvarTable };
var attachList = __name(function () {
  return {
    coverage: this.parsePointer(Parser.coverage),
    attachPoints: this.parseList(Parser.pointer(Parser.uShortList)),
  };
}, "attachList");
var caretValue = __name(function () {
  var format = this.parseUShort();
  check.argument(format === 1 || format === 2 || format === 3, "Unsupported CaretValue table version.");
  if (format === 1) return { coordinate: this.parseShort() };
  if (format === 2) return { pointindex: this.parseShort() };
  if (format === 3) return { coordinate: this.parseShort() };
}, "caretValue");
var ligGlyph = __name(function () {
  return this.parseList(Parser.pointer(caretValue));
}, "ligGlyph");
var ligCaretList = __name(function () {
  return { coverage: this.parsePointer(Parser.coverage), ligGlyphs: this.parseList(Parser.pointer(ligGlyph)) };
}, "ligCaretList");
var markGlyphSets = __name(function () {
  this.parseUShort();
  return this.parseList(Parser.pointer(Parser.coverage));
}, "markGlyphSets");
function parseGDEFTable(data, start) {
  start = start || 0;
  var parser = new Parser(data, start);
  var version = parser.parseVersion(1);
  check.argument(version === 1 || version === 1.2 || version === 1.3, "Unsupported GDEF table version.");
  var table = {
    version,
    classDef: parser.parsePointer(Parser.classDef),
    attachList: parser.parsePointer(attachList),
    ligCaretList: parser.parsePointer(ligCaretList),
    markAttachClassDef: parser.parsePointer(Parser.classDef),
  };
  if (version >= 1.2) {
    table.markGlyphSets = parser.parsePointer(markGlyphSets);
  }
  return table;
}
__name(parseGDEFTable, "parseGDEFTable");
