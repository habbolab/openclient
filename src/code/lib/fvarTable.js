var fvarTable = { make: makeFvarTable, parse: parseFvarTable };
var attachList = __name(function () {
  return {
    coverage: this.parsePointer(Parser.coverage),
    attachPoints: this.parseList(Parser.pointer(Parser.uShortList)),
  };
}, "attachList");
var caretValue = __name(function () {
  var i = this.parseUShort();
  check.argument(i === 1 || i === 2 || i === 3, "Unsupported CaretValue table version.");
  if (i === 1) return { coordinate: this.parseShort() };
  if (i === 2) return { pointindex: this.parseShort() };
  if (i === 3) return { coordinate: this.parseShort() };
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
function parseGDEFTable(i, e) {
  e = e || 0;
  var parser = new Parser(i, e);
  var r = parser.parseVersion(1);
  check.argument(r === 1 || r === 1.2 || r === 1.3, "Unsupported GDEF table version.");
  var a = {
    version: r,
    classDef: parser.parsePointer(Parser.classDef),
    attachList: parser.parsePointer(attachList),
    ligCaretList: parser.parsePointer(ligCaretList),
    markAttachClassDef: parser.parsePointer(Parser.classDef),
  };
  if (r >= 1.2) {
    a.markGlyphSets = parser.parsePointer(markGlyphSets);
  }
  return a;
}
__name(parseGDEFTable, "parseGDEFTable");
