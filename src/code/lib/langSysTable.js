var langSysTable = { reserved: Parser.uShort, reqFeatureIndex: Parser.uShort, featureIndexes: Parser.uShortList };
Parser.prototype.parseScriptList = function () {
  return (
    this.parsePointer(
      Parser.recordList({
        tag: Parser.tag,
        script: Parser.pointer({
          defaultLangSys: Parser.pointer(langSysTable),
          langSysRecords: Parser.recordList({ tag: Parser.tag, langSys: Parser.pointer(langSysTable) }),
        }),
      }),
    ) || []
  );
};
Parser.prototype.parseFeatureList = function () {
  return (
    this.parsePointer(
      Parser.recordList({
        tag: Parser.tag,
        feature: Parser.pointer({ featureParams: Parser.offset16, lookupListIndexes: Parser.uShortList }),
      }),
    ) || []
  );
};
Parser.prototype.parseLookupList = function (subtableParsers) {
  return (
    this.parsePointer(
      Parser.list(
        Parser.pointer(function () {
          var lookupType = this.parseUShort();
          check.argument(1 <= lookupType && lookupType <= 9, "GPOS/GSUB lookup type " + lookupType + " unknown.");
          var lookupFlag = this.parseUShort();
          var hasMarkFilteringSet = lookupFlag & 16;
          return {
            lookupType,
            lookupFlag,
            subtables: this.parseList(Parser.pointer(subtableParsers[lookupType])),
            markFilteringSet: hasMarkFilteringSet ? this.parseUShort() : void 0,
          };
        }),
      ),
    ) || []
  );
};
Parser.prototype.parseFeatureVariationsList = function () {
  return (
    this.parsePointer32(function () {
      var majorVersion = this.parseUShort();
      var minorVersion = this.parseUShort();
      check.argument(majorVersion === 1 && minorVersion < 1, "GPOS/GSUB feature variations table unknown.");
      var featureVariations = this.parseRecordList32({
        conditionSetOffset: Parser.offset32,
        featureTableSubstitutionOffset: Parser.offset32,
      });
      return featureVariations;
    }) || []
  );
};
var opentypeParse = {
  getByte: getByte,
  getCard8: getByte,
  getUShort: getUShort,
  getCard16: getUShort,
  getShort: getShort,
  getULong: getULong,
  getFixed: getFixed,
  getTag: getTag,
  getOffset: getOffset,
  getBytes: getBytes,
  bytesToString: bytesToString,
  Parser: Parser,
};
function parseCmapTableFormat12(cmap, parser) {
  parser.parseUShort();
  cmap.length = parser.parseULong();
  cmap.language = parser.parseULong();
  var groupCount;
  cmap.groupCount = groupCount = parser.parseULong();
  cmap.glyphIndexMap = {};
  for (var groupIndex = 0; groupIndex < groupCount; groupIndex += 1)
    for (
      var startCharCode = parser.parseULong(),
        endCharCode = parser.parseULong(),
        glyphId = parser.parseULong(),
        charCode = startCharCode;
      charCode <= endCharCode;
      charCode += 1
    ) {
      cmap.glyphIndexMap[charCode] = glyphId;
      glyphId++;
    }
}
__name(parseCmapTableFormat12, "parseCmapTableFormat12");
function parseCmapTableFormat4(cmap, parser, data, tableStart, subtableOffset) {
  cmap.length = parser.parseUShort();
  cmap.language = parser.parseUShort();
  var segCount;
  cmap.segCount = segCount = parser.parseUShort() >> 1;
  parser.skip("uShort", 3);
  cmap.glyphIndexMap = {};
  for (
    var endCountParser = new opentypeParse.Parser(data, tableStart + subtableOffset + 14),
      startCountParser = new opentypeParse.Parser(data, tableStart + subtableOffset + 16 + segCount * 2),
      idDeltaParser = new opentypeParse.Parser(data, tableStart + subtableOffset + 16 + segCount * 4),
      idRangeOffsetParser = new opentypeParse.Parser(data, tableStart + subtableOffset + 16 + segCount * 6),
      glyphIndexOffset = tableStart + subtableOffset + 16 + segCount * 8,
      segmentIndex = 0;
    segmentIndex < segCount - 1;
    segmentIndex += 1
  )
    for (
      var glyphIndex = void 0,
        segmentEnd = endCountParser.parseUShort(),
        segmentStart = startCountParser.parseUShort(),
        idDelta = idDeltaParser.parseShort(),
        idRangeOffset = idRangeOffsetParser.parseUShort(),
        charCode = segmentStart;
      charCode <= segmentEnd;
      charCode += 1
    ) {
      if (idRangeOffset !== 0) {
        glyphIndexOffset = idRangeOffsetParser.offset + idRangeOffsetParser.relativeOffset - 2;
        glyphIndexOffset += idRangeOffset;
        glyphIndexOffset += (charCode - segmentStart) * 2;
        glyphIndex = opentypeParse.getUShort(data, glyphIndexOffset);
        if (glyphIndex !== 0) {
          glyphIndex = (glyphIndex + idDelta) & 65535;
        }
      } else {
        glyphIndex = (charCode + idDelta) & 65535;
      }
      cmap.glyphIndexMap[charCode] = glyphIndex;
    }
}
__name(parseCmapTableFormat4, "parseCmapTableFormat4");
function parseCmapTable(data, start) {
  var cmap = {};
  cmap.version = opentypeParse.getUShort(data, start);
  check.argument(cmap.version === 0, "cmap table version should be 0.");
  cmap.numTables = opentypeParse.getUShort(data, start + 2);
  for (var subtableOffset = -1, tableIndex = cmap.numTables - 1; tableIndex >= 0; tableIndex -= 1) {
    var platformId = opentypeParse.getUShort(data, start + 4 + tableIndex * 8);
    var encodingId = opentypeParse.getUShort(data, start + 4 + tableIndex * 8 + 2);
    if (
      (platformId === 3 && (encodingId === 0 || encodingId === 1 || encodingId === 10)) ||
      (platformId === 0 &&
        (encodingId === 0 || encodingId === 1 || encodingId === 2 || encodingId === 3 || encodingId === 4))
    ) {
      subtableOffset = opentypeParse.getULong(data, start + 4 + tableIndex * 8 + 4);
      break;
    }
  }
  if (subtableOffset === -1) throw new Error("No valid cmap sub-tables found.");
  var subtableParser = new opentypeParse.Parser(data, start + subtableOffset);
  cmap.format = subtableParser.parseUShort();
  if (cmap.format === 12) parseCmapTableFormat12(cmap, subtableParser);
  else if (cmap.format === 4) parseCmapTableFormat4(cmap, subtableParser, data, start, subtableOffset);
  else throw new Error("Only format 4 and 12 cmap tables are supported (found format " + cmap.format + ").");
  return cmap;
}
__name(parseCmapTable, "parseCmapTable");
function addSegment(cmapTable, unicode, glyphIndex) {
  cmapTable.segments.push({ end: unicode, start: unicode, delta: -(unicode - glyphIndex), offset: 0, glyphIndex });
}
__name(addSegment, "addSegment");
function addTerminatorSegment(cmapTable) {
  cmapTable.segments.push({ end: 65535, start: 65535, delta: 1, offset: 0 });
}
__name(addTerminatorSegment, "addTerminatorSegment");
function makeCmapTable(glyphs) {
  var isBmpOnly = true;
  var glyphIndex;
  for (glyphIndex = glyphs.length - 1; glyphIndex > 0; glyphIndex -= 1) {
    var checkedGlyph = glyphs.get(glyphIndex);
    if (checkedGlyph.unicode > 65535) {
      isBmpOnly = false;
      break;
    }
  }
  var fields = [
    { name: "version", type: "USHORT", value: 0 },
    { name: "numTables", type: "USHORT", value: isBmpOnly ? 1 : 2 },
    { name: "platformID", type: "USHORT", value: 3 },
    { name: "encodingID", type: "USHORT", value: 1 },
    { name: "offset", type: "ULONG", value: isBmpOnly ? 12 : 20 },
  ];
  if (!isBmpOnly) {
    fields = fields.concat([
      { name: "cmap12PlatformID", type: "USHORT", value: 3 },
      { name: "cmap12EncodingID", type: "USHORT", value: 10 },
      { name: "cmap12Offset", type: "ULONG", value: 0 },
    ]);
  }
  fields = fields.concat([
    { name: "format", type: "USHORT", value: 4 },
    { name: "cmap4Length", type: "USHORT", value: 0 },
    { name: "language", type: "USHORT", value: 0 },
    { name: "segCountX2", type: "USHORT", value: 0 },
    { name: "searchRange", type: "USHORT", value: 0 },
    { name: "entrySelector", type: "USHORT", value: 0 },
    { name: "rangeShift", type: "USHORT", value: 0 },
  ]);
  var cmapTable = new table.Table("cmap", fields);
  for (cmapTable.segments = [], glyphIndex = 0; glyphIndex < glyphs.length; glyphIndex += 1) {
    for (var glyph = glyphs.get(glyphIndex), unicodeIndex = 0; unicodeIndex < glyph.unicodes.length; unicodeIndex += 1)
      addSegment(cmapTable, glyph.unicodes[unicodeIndex], glyphIndex);
    cmapTable.segments = cmapTable.segments.sort(function (segmentA, segmentB) {
      return segmentA.start - segmentB.start;
    });
  }
  addTerminatorSegment(cmapTable);
  var length = cmapTable.segments.length;
  var skippedSegments = 0;
  var endFields = [];
  var startFields = [];
  var idDeltaFields = [];
  var idRangeOffsetFields = [];
  var glyphFields = [];
  var cmap12Fields = [];
  for (glyphIndex = 0; glyphIndex < length; glyphIndex += 1) {
    var segment = cmapTable.segments[glyphIndex];
    if (segment.end <= 65535 && segment.start <= 65535) {
      endFields = endFields.concat({ name: "end_" + glyphIndex, type: "USHORT", value: segment.end });
      startFields = startFields.concat({ name: "start_" + glyphIndex, type: "USHORT", value: segment.start });
      idDeltaFields = idDeltaFields.concat({ name: "idDelta_" + glyphIndex, type: "SHORT", value: segment.delta });
      idRangeOffsetFields = idRangeOffsetFields.concat({
        name: "idRangeOffset_" + glyphIndex,
        type: "USHORT",
        value: segment.offset,
      });
      if (segment.glyphId !== void 0) {
        glyphFields = glyphFields.concat({ name: "glyph_" + glyphIndex, type: "USHORT", value: segment.glyphId });
      }
    } else {
      skippedSegments += 1;
    }
    if (!isBmpOnly && segment.glyphIndex !== void 0) {
      cmap12Fields = cmap12Fields.concat({ name: "cmap12Start_" + glyphIndex, type: "ULONG", value: segment.start });
      cmap12Fields = cmap12Fields.concat({ name: "cmap12End_" + glyphIndex, type: "ULONG", value: segment.end });
      cmap12Fields = cmap12Fields.concat({
        name: "cmap12Glyph_" + glyphIndex,
        type: "ULONG",
        value: segment.glyphIndex,
      });
    }
  }
  cmapTable.segCountX2 = (length - skippedSegments) * 2;
  cmapTable.searchRange = Math.pow(2, Math.floor(Math.log(length - skippedSegments) / Math.log(2))) * 2;
  cmapTable.entrySelector = Math.log(cmapTable.searchRange / 2) / Math.log(2);
  cmapTable.rangeShift = cmapTable.segCountX2 - cmapTable.searchRange;
  cmapTable.fields = cmapTable.fields.concat(endFields);
  cmapTable.fields.push({ name: "reservedPad", type: "USHORT", value: 0 });
  cmapTable.fields = cmapTable.fields.concat(startFields);
  cmapTable.fields = cmapTable.fields.concat(idDeltaFields);
  cmapTable.fields = cmapTable.fields.concat(idRangeOffsetFields);
  cmapTable.fields = cmapTable.fields.concat(glyphFields);
  cmapTable.cmap4Length =
    14 +
    endFields.length * 2 +
    2 +
    startFields.length * 2 +
    idDeltaFields.length * 2 +
    idRangeOffsetFields.length * 2 +
    glyphFields.length * 2;
  if (!isBmpOnly) {
    var cmap12Length = 16 + cmap12Fields.length * 4;
    cmapTable.cmap12Offset = 20 + cmapTable.cmap4Length;
    cmapTable.fields = cmapTable.fields.concat([
      { name: "cmap12Format", type: "USHORT", value: 12 },
      { name: "cmap12Reserved", type: "USHORT", value: 0 },
      { name: "cmap12Length", type: "ULONG", value: cmap12Length },
      { name: "cmap12Language", type: "ULONG", value: 0 },
      { name: "cmap12nGroups", type: "ULONG", value: cmap12Fields.length / 3 },
    ]);
    cmapTable.fields = cmapTable.fields.concat(cmap12Fields);
  }
  return cmapTable;
}
__name(makeCmapTable, "makeCmapTable");
