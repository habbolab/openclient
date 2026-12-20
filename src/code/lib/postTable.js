var postTable = { parse: parsePostTable, make: makePostTable };
var gsubSubtableParsers = new Array(9);
gsubSubtableParsers[1] = __name(function () {
  var e = this.offset + this.relativeOffset;
  var t = this.parseUShort();
  if (t === 1)
    return { substFormat: 1, coverage: this.parsePointer(Parser.coverage), deltaGlyphId: this.parseUShort() };
  if (t === 2)
    return { substFormat: 2, coverage: this.parsePointer(Parser.coverage), substitute: this.parseOffset16List() };
  check.assert(false, "0x" + e.toString(16) + ": lookup type 1 format must be 1 or 2.");
}, "parseLookup1");
gsubSubtableParsers[2] = __name(function () {
  var e = this.parseUShort();
  check.argument(e === 1, "GSUB Multiple Substitution Subtable identifier-format must be 1");
  return { substFormat: e, coverage: this.parsePointer(Parser.coverage), sequences: this.parseListOfLists() };
}, "parseLookup2");
gsubSubtableParsers[3] = __name(function () {
  var e = this.parseUShort();
  check.argument(e === 1, "GSUB Alternate Substitution Subtable identifier-format must be 1");
  return { substFormat: e, coverage: this.parsePointer(Parser.coverage), alternateSets: this.parseListOfLists() };
}, "parseLookup3");
gsubSubtableParsers[4] = __name(function () {
  var e = this.parseUShort();
  check.argument(e === 1, "GSUB ligature table identifier-format must be 1");
  return {
    substFormat: e,
    coverage: this.parsePointer(Parser.coverage),
    ligatureSets: this.parseListOfLists(function () {
      return { ligGlyph: this.parseUShort(), components: this.parseUShortList(this.parseUShort() - 1) };
    }),
  };
}, "parseLookup4");
var lookupRecordDesc = { sequenceIndex: Parser.uShort, lookupListIndex: Parser.uShort };
gsubSubtableParsers[5] = __name(function () {
  var e = this.offset + this.relativeOffset;
  var t = this.parseUShort();
  if (t === 1)
    return {
      substFormat: t,
      coverage: this.parsePointer(Parser.coverage),
      ruleSets: this.parseListOfLists(function () {
        var s = this.parseUShort();
        var o = this.parseUShort();
        return { input: this.parseUShortList(s - 1), lookupRecords: this.parseRecordList(o, lookupRecordDesc) };
      }),
    };
  if (t === 2)
    return {
      substFormat: t,
      coverage: this.parsePointer(Parser.coverage),
      classDef: this.parsePointer(Parser.classDef),
      classSets: this.parseListOfLists(function () {
        var s = this.parseUShort();
        var o = this.parseUShort();
        return { classes: this.parseUShortList(s - 1), lookupRecords: this.parseRecordList(o, lookupRecordDesc) };
      }),
    };
  if (t === 3) {
    var r = this.parseUShort();
    var a = this.parseUShort();
    return {
      substFormat: t,
      coverages: this.parseList(r, Parser.pointer(Parser.coverage)),
      lookupRecords: this.parseRecordList(a, lookupRecordDesc),
    };
  }
  check.assert(false, "0x" + e.toString(16) + ": lookup type 5 format must be 1, 2 or 3.");
}, "parseLookup5");
gsubSubtableParsers[6] = __name(function () {
  var e = this.offset + this.relativeOffset;
  var t = this.parseUShort();
  if (t === 1)
    return {
      substFormat: 1,
      coverage: this.parsePointer(Parser.coverage),
      chainRuleSets: this.parseListOfLists(function () {
        return {
          backtrack: this.parseUShortList(),
          input: this.parseUShortList(this.parseShort() - 1),
          lookahead: this.parseUShortList(),
          lookupRecords: this.parseRecordList(lookupRecordDesc),
        };
      }),
    };
  if (t === 2)
    return {
      substFormat: 2,
      coverage: this.parsePointer(Parser.coverage),
      backtrackClassDef: this.parsePointer(Parser.classDef),
      inputClassDef: this.parsePointer(Parser.classDef),
      lookaheadClassDef: this.parsePointer(Parser.classDef),
      chainClassSet: this.parseListOfLists(function () {
        return {
          backtrack: this.parseUShortList(),
          input: this.parseUShortList(this.parseShort() - 1),
          lookahead: this.parseUShortList(),
          lookupRecords: this.parseRecordList(lookupRecordDesc),
        };
      }),
    };
  if (t === 3)
    return {
      substFormat: 3,
      backtrackCoverage: this.parseList(Parser.pointer(Parser.coverage)),
      inputCoverage: this.parseList(Parser.pointer(Parser.coverage)),
      lookaheadCoverage: this.parseList(Parser.pointer(Parser.coverage)),
      lookupRecords: this.parseRecordList(lookupRecordDesc),
    };
  check.assert(false, "0x" + e.toString(16) + ": lookup type 6 format must be 1, 2 or 3.");
}, "parseLookup6");
gsubSubtableParsers[7] = __name(function () {
  var e = this.parseUShort();
  check.argument(e === 1, "GSUB Extension Substitution subtable identifier-format must be 1");
  var t = this.parseUShort();
  var parser = new Parser(this.data, this.offset + this.parseULong());
  return { substFormat: 1, lookupType: t, extension: gsubSubtableParsers[t].call(parser) };
}, "parseLookup7");
gsubSubtableParsers[8] = __name(function () {
  var e = this.parseUShort();
  check.argument(e === 1, "GSUB Reverse Chaining Contextual Single Substitution Subtable identifier-format must be 1");
  return {
    substFormat: e,
    coverage: this.parsePointer(Parser.coverage),
    backtrackCoverage: this.parseList(Parser.pointer(Parser.coverage)),
    lookaheadCoverage: this.parseList(Parser.pointer(Parser.coverage)),
    substitutes: this.parseUShortList(),
  };
}, "parseLookup8");
function parseGsubTable(i, e) {
  e = e || 0;
  var parser = new Parser(i, e);
  var r = parser.parseVersion(1);
  check.argument(r === 1 || r === 1.1, "Unsupported GSUB table version.");
  return r === 1
    ? {
        version: r,
        scripts: parser.parseScriptList(),
        features: parser.parseFeatureList(),
        lookups: parser.parseLookupList(gsubSubtableParsers),
      }
    : {
        version: r,
        scripts: parser.parseScriptList(),
        features: parser.parseFeatureList(),
        lookups: parser.parseLookupList(gsubSubtableParsers),
        variations: parser.parseFeatureVariationsList(),
      };
}
__name(parseGsubTable, "parseGsubTable");
