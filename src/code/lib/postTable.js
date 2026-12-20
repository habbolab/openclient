var postTable = { parse: parsePostTable, make: makePostTable };
var gsubSubtableParsers = new Array(9);
gsubSubtableParsers[1] = __name(function () {
  var position = this.offset + this.relativeOffset;
  var substFormat = this.parseUShort();
  if (substFormat === 1)
    return { substFormat: 1, coverage: this.parsePointer(Parser.coverage), deltaGlyphId: this.parseUShort() };
  if (substFormat === 2)
    return { substFormat: 2, coverage: this.parsePointer(Parser.coverage), substitute: this.parseOffset16List() };
  check.assert(false, "0x" + position.toString(16) + ": lookup type 1 format must be 1 or 2.");
}, "parseLookup1");
gsubSubtableParsers[2] = __name(function () {
  var substFormat = this.parseUShort();
  check.argument(substFormat === 1, "GSUB Multiple Substitution Subtable identifier-format must be 1");
  return { substFormat, coverage: this.parsePointer(Parser.coverage), sequences: this.parseListOfLists() };
}, "parseLookup2");
gsubSubtableParsers[3] = __name(function () {
  var substFormat = this.parseUShort();
  check.argument(substFormat === 1, "GSUB Alternate Substitution Subtable identifier-format must be 1");
  return { substFormat, coverage: this.parsePointer(Parser.coverage), alternateSets: this.parseListOfLists() };
}, "parseLookup3");
gsubSubtableParsers[4] = __name(function () {
  var substFormat = this.parseUShort();
  check.argument(substFormat === 1, "GSUB ligature table identifier-format must be 1");
  return {
    substFormat,
    coverage: this.parsePointer(Parser.coverage),
    ligatureSets: this.parseListOfLists(function () {
      return { ligGlyph: this.parseUShort(), components: this.parseUShortList(this.parseUShort() - 1) };
    }),
  };
}, "parseLookup4");
var lookupRecordDesc = { sequenceIndex: Parser.uShort, lookupListIndex: Parser.uShort };
gsubSubtableParsers[5] = __name(function () {
  var position = this.offset + this.relativeOffset;
  var substFormat = this.parseUShort();
  if (substFormat === 1)
    return {
      substFormat,
      coverage: this.parsePointer(Parser.coverage),
      ruleSets: this.parseListOfLists(function () {
        var glyphCount = this.parseUShort();
        var lookupCount = this.parseUShort();
        return {
          input: this.parseUShortList(glyphCount - 1),
          lookupRecords: this.parseRecordList(lookupCount, lookupRecordDesc),
        };
      }),
    };
  if (substFormat === 2)
    return {
      substFormat,
      coverage: this.parsePointer(Parser.coverage),
      classDef: this.parsePointer(Parser.classDef),
      classSets: this.parseListOfLists(function () {
        var glyphCount = this.parseUShort();
        var lookupCount = this.parseUShort();
        return {
          classes: this.parseUShortList(glyphCount - 1),
          lookupRecords: this.parseRecordList(lookupCount, lookupRecordDesc),
        };
      }),
    };
  if (substFormat === 3) {
    var glyphCount = this.parseUShort();
    var lookupCount = this.parseUShort();
    return {
      substFormat,
      coverages: this.parseList(glyphCount, Parser.pointer(Parser.coverage)),
      lookupRecords: this.parseRecordList(lookupCount, lookupRecordDesc),
    };
  }
  check.assert(false, "0x" + position.toString(16) + ": lookup type 5 format must be 1, 2 or 3.");
}, "parseLookup5");
gsubSubtableParsers[6] = __name(function () {
  var position = this.offset + this.relativeOffset;
  var substFormat = this.parseUShort();
  if (substFormat === 1)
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
  if (substFormat === 2)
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
  if (substFormat === 3)
    return {
      substFormat: 3,
      backtrackCoverage: this.parseList(Parser.pointer(Parser.coverage)),
      inputCoverage: this.parseList(Parser.pointer(Parser.coverage)),
      lookaheadCoverage: this.parseList(Parser.pointer(Parser.coverage)),
      lookupRecords: this.parseRecordList(lookupRecordDesc),
    };
  check.assert(false, "0x" + position.toString(16) + ": lookup type 6 format must be 1, 2 or 3.");
}, "parseLookup6");
gsubSubtableParsers[7] = __name(function () {
  var substFormat = this.parseUShort();
  check.argument(substFormat === 1, "GSUB Extension Substitution subtable identifier-format must be 1");
  var lookupType = this.parseUShort();
  var parser = new Parser(this.data, this.offset + this.parseULong());
  return { substFormat: 1, lookupType, extension: gsubSubtableParsers[lookupType].call(parser) };
}, "parseLookup7");
gsubSubtableParsers[8] = __name(function () {
  var substFormat = this.parseUShort();
  check.argument(
    substFormat === 1,
    "GSUB Reverse Chaining Contextual Single Substitution Subtable identifier-format must be 1",
  );
  return {
    substFormat,
    coverage: this.parsePointer(Parser.coverage),
    backtrackCoverage: this.parseList(Parser.pointer(Parser.coverage)),
    lookaheadCoverage: this.parseList(Parser.pointer(Parser.coverage)),
    substitutes: this.parseUShortList(),
  };
}, "parseLookup8");
function parseGsubTable(data, offset) {
  offset = offset || 0;
  var parser = new Parser(data, offset);
  var version = parser.parseVersion(1);
  check.argument(version === 1 || version === 1.1, "Unsupported GSUB table version.");
  return version === 1
    ? {
        version,
        scripts: parser.parseScriptList(),
        features: parser.parseFeatureList(),
        lookups: parser.parseLookupList(gsubSubtableParsers),
      }
    : {
        version,
        scripts: parser.parseScriptList(),
        features: parser.parseFeatureList(),
        lookups: parser.parseLookupList(gsubSubtableParsers),
        variations: parser.parseFeatureVariationsList(),
      };
}
__name(parseGsubTable, "parseGsubTable");
