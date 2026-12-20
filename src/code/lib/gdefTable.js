var gdefTable = { parse: parseGDEFTable };
var gposSubtableParsers = new Array(10);
gposSubtableParsers[1] = __name(function () {
  var e = this.offset + this.relativeOffset;
  var t = this.parseUShort();
  if (t === 1) return { posFormat: 1, coverage: this.parsePointer(Parser.coverage), value: this.parseValueRecord() };
  if (t === 2)
    return { posFormat: 2, coverage: this.parsePointer(Parser.coverage), values: this.parseValueRecordList() };
  check.assert(false, "0x" + e.toString(16) + ": GPOS lookup type 1 format must be 1 or 2.");
}, "parseLookup1");
gposSubtableParsers[2] = __name(function () {
  var e = this.offset + this.relativeOffset;
  var t = this.parseUShort();
  check.assert(t === 1 || t === 2, "0x" + e.toString(16) + ": GPOS lookup type 2 format must be 1 or 2.");
  var r = this.parsePointer(Parser.coverage);
  var a = this.parseUShort();
  var s = this.parseUShort();
  if (t === 1)
    return {
      posFormat: t,
      coverage: r,
      valueFormat1: a,
      valueFormat2: s,
      pairSets: this.parseList(
        Parser.pointer(
          Parser.list(function () {
            return {
              secondGlyph: this.parseUShort(),
              value1: this.parseValueRecord(a),
              value2: this.parseValueRecord(s),
            };
          }),
        ),
      ),
    };
  if (t === 2) {
    var o = this.parsePointer(Parser.classDef);
    var d = this.parsePointer(Parser.classDef);
    var c = this.parseUShort();
    var f = this.parseUShort();
    return {
      posFormat: t,
      coverage: r,
      valueFormat1: a,
      valueFormat2: s,
      classDef1: o,
      classDef2: d,
      class1Count: c,
      class2Count: f,
      classRecords: this.parseList(
        c,
        Parser.list(f, function () {
          return { value1: this.parseValueRecord(a), value2: this.parseValueRecord(s) };
        }),
      ),
    };
  }
}, "parseLookup2");
gposSubtableParsers[3] = __name(function () {
  return { error: "GPOS Lookup 3 not supported" };
}, "parseLookup3");
gposSubtableParsers[4] = __name(function () {
  return { error: "GPOS Lookup 4 not supported" };
}, "parseLookup4");
gposSubtableParsers[5] = __name(function () {
  return { error: "GPOS Lookup 5 not supported" };
}, "parseLookup5");
gposSubtableParsers[6] = __name(function () {
  return { error: "GPOS Lookup 6 not supported" };
}, "parseLookup6");
gposSubtableParsers[7] = __name(function () {
  return { error: "GPOS Lookup 7 not supported" };
}, "parseLookup7");
gposSubtableParsers[8] = __name(function () {
  return { error: "GPOS Lookup 8 not supported" };
}, "parseLookup8");
gposSubtableParsers[9] = __name(function () {
  return { error: "GPOS Lookup 9 not supported" };
}, "parseLookup9");
function parseGposTable(i, e) {
  e = e || 0;
  var parser = new Parser(i, e);
  var r = parser.parseVersion(1);
  check.argument(r === 1 || r === 1.1, "Unsupported GPOS table version " + r);
  return r === 1
    ? {
        version: r,
        scripts: parser.parseScriptList(),
        features: parser.parseFeatureList(),
        lookups: parser.parseLookupList(gposSubtableParsers),
      }
    : {
        version: r,
        scripts: parser.parseScriptList(),
        features: parser.parseFeatureList(),
        lookups: parser.parseLookupList(gposSubtableParsers),
        variations: parser.parseFeatureVariationsList(),
      };
}
__name(parseGposTable, "parseGposTable");
