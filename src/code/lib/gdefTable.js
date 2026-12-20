var gdefTable = { parse: parseGDEFTable };
var gposSubtableParsers = new Array(10);
gposSubtableParsers[1] = __name(function () {
  var offset = this.offset + this.relativeOffset;
  var format = this.parseUShort();
  if (format === 1)
    return { posFormat: 1, coverage: this.parsePointer(Parser.coverage), value: this.parseValueRecord() };
  if (format === 2)
    return { posFormat: 2, coverage: this.parsePointer(Parser.coverage), values: this.parseValueRecordList() };
  check.assert(false, "0x" + offset.toString(16) + ": GPOS lookup type 1 format must be 1 or 2.");
}, "parseLookup1");
gposSubtableParsers[2] = __name(function () {
  var offset = this.offset + this.relativeOffset;
  var format = this.parseUShort();
  check.assert(
    format === 1 || format === 2,
    "0x" + offset.toString(16) + ": GPOS lookup type 2 format must be 1 or 2.",
  );
  var coverage = this.parsePointer(Parser.coverage);
  var valueFormat1 = this.parseUShort();
  var valueFormat2 = this.parseUShort();
  if (format === 1)
    return {
      posFormat: format,
      coverage,
      valueFormat1,
      valueFormat2,
      pairSets: this.parseList(
        Parser.pointer(
          Parser.list(function () {
            return {
              secondGlyph: this.parseUShort(),
              value1: this.parseValueRecord(valueFormat1),
              value2: this.parseValueRecord(valueFormat2),
            };
          }),
        ),
      ),
    };
  if (format === 2) {
    var classDef1 = this.parsePointer(Parser.classDef);
    var classDef2 = this.parsePointer(Parser.classDef);
    var class1Count = this.parseUShort();
    var class2Count = this.parseUShort();
    return {
      posFormat: format,
      coverage,
      valueFormat1,
      valueFormat2,
      classDef1,
      classDef2,
      class1Count,
      class2Count,
      classRecords: this.parseList(
        class1Count,
        Parser.list(class2Count, function () {
          return { value1: this.parseValueRecord(valueFormat1), value2: this.parseValueRecord(valueFormat2) };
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
function parseGposTable(data, start) {
  start = start || 0;
  var parser = new Parser(data, start);
  var version = parser.parseVersion(1);
  check.argument(version === 1 || version === 1.1, "Unsupported GPOS table version " + version);
  return version === 1
    ? {
        version,
        scripts: parser.parseScriptList(),
        features: parser.parseFeatureList(),
        lookups: parser.parseLookupList(gposSubtableParsers),
      }
    : {
        version,
        scripts: parser.parseScriptList(),
        features: parser.parseFeatureList(),
        lookups: parser.parseLookupList(gposSubtableParsers),
        variations: parser.parseFeatureVariationsList(),
      };
}
__name(parseGposTable, "parseGposTable");
