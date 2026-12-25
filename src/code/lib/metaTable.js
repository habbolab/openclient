var metaTable = { parse: parseMetaTable, make: makeMetaTable };
function log2(value) {
  return (Math.log(value) / Math.log(2)) | 0;
}
__name(log2, "log2");
function computeCheckSum(bytes) {
  for (; bytes.length % 4 !== 0;) bytes.push(0);
  for (var sum = 0, offset = 0; offset < bytes.length; offset += 4)
    sum += (bytes[offset] << 24) + (bytes[offset + 1] << 16) + (bytes[offset + 2] << 8) + bytes[offset + 3];
  sum %= Math.pow(2, 32);
  return sum;
}
__name(computeCheckSum, "computeCheckSum");
function makeTableRecord(tag, checkSum, offset, length) {
  return new table.Record("Table Record", [
    { name: "tag", type: "TAG", value: tag !== void 0 ? tag : "" },
    { name: "checkSum", type: "ULONG", value: checkSum !== void 0 ? checkSum : 0 },
    { name: "offset", type: "ULONG", value: offset !== void 0 ? offset : 0 },
    { name: "length", type: "ULONG", value: length !== void 0 ? length : 0 },
  ]);
}
__name(makeTableRecord, "makeTableRecord");
function makeSfntTable(tables) {
  var sfnt = new table.Table("sfnt", [
    { name: "version", type: "TAG", value: "OTTO" },
    { name: "numTables", type: "USHORT", value: 0 },
    { name: "searchRange", type: "USHORT", value: 0 },
    { name: "entrySelector", type: "USHORT", value: 0 },
    { name: "rangeShift", type: "USHORT", value: 0 },
  ]);
  sfnt.tables = tables;
  sfnt.numTables = tables.length;
  var pow2 = Math.pow(2, log2(sfnt.numTables));
  sfnt.searchRange = 16 * pow2;
  sfnt.entrySelector = log2(pow2);
  sfnt.rangeShift = sfnt.numTables * 16 - sfnt.searchRange;
  for (
    var tableRecords = [], tableFields = [], offset = sfnt.sizeOf() + makeTableRecord().sizeOf() * sfnt.numTables;
    offset % 4 !== 0;
  ) {
    offset += 1;
    tableFields.push({ name: "padding", type: "BYTE", value: 0 });
  }
  for (var tableIndex = 0; tableIndex < tables.length; tableIndex += 1) {
    var tableEntry = tables[tableIndex];
    check.argument(tableEntry.tableName.length === 4, "Table name" + tableEntry.tableName + " is invalid.");
    var tableLength = tableEntry.sizeOf();
    var record = makeTableRecord(tableEntry.tableName, computeCheckSum(tableEntry.encode()), offset, tableLength);
    for (
      tableRecords.push({ name: record.tag + " Table Record", type: "RECORD", value: record }),
        tableFields.push({ name: tableEntry.tableName + " table", type: "RECORD", value: tableEntry }),
        offset += tableLength,
        check.argument(!isNaN(offset), "Something went wrong calculating the offset.");
      offset % 4 !== 0;
    ) {
      offset += 1;
      tableFields.push({ name: "padding", type: "BYTE", value: 0 });
    }
  }
  tableRecords.sort(function (recordA, recordB) {
    return recordA.value.tag > recordB.value.tag ? 1 : -1;
  });
  sfnt.fields = sfnt.fields.concat(tableRecords);
  sfnt.fields = sfnt.fields.concat(tableFields);
  return sfnt;
}
__name(makeSfntTable, "makeSfntTable");
function metricsForChar(font, chars, fallbackMetrics) {
  for (var index = 0; index < chars.length; index += 1) {
    var glyphIndex = font.charToGlyphIndex(chars[index]);
    if (glyphIndex > 0) {
      var glyph = font.glyphs.get(glyphIndex);
      return glyph.getMetrics();
    }
  }
  return fallbackMetrics;
}
__name(metricsForChar, "metricsForChar");
function average(values) {
  for (var sum = 0, index = 0; index < values.length; index += 1) sum += values[index];
  return sum / values.length;
}
__name(average, "average");
function fontToSfntTable(font) {
  for (
    var xMins = [],
      yMins = [],
      xMaxs = [],
      yMaxs = [],
      advanceWidths = [],
      leftSideBearings = [],
      rightSideBearings = [],
      firstCharIndex,
      lastCharIndex = 0,
      unicodeRange1 = 0,
      unicodeRange2 = 0,
      unicodeRange3 = 0,
      unicodeRange4 = 0,
      glyphIndex = 0;
    glyphIndex < font.glyphs.length;
    glyphIndex += 1
  ) {
    var glyph = font.glyphs.get(glyphIndex);
    var unicode = glyph.unicode | 0;
    if (isNaN(glyph.advanceWidth))
      throw new Error("Glyph " + glyph.name + " (" + glyphIndex + "): advanceWidth is not a number.");
    if ((firstCharIndex > unicode || firstCharIndex === void 0) && unicode > 0) {
      firstCharIndex = unicode;
    }
    if (lastCharIndex < unicode) {
      lastCharIndex = unicode;
    }
    var rangeBit = os2Table.getUnicodeRange(unicode);
    if (rangeBit < 32) unicodeRange1 |= 1 << rangeBit;
    else if (rangeBit < 64) unicodeRange2 |= 1 << (rangeBit - 32);
    else if (rangeBit < 96) unicodeRange3 |= 1 << (rangeBit - 64);
    else if (rangeBit < 123) unicodeRange4 |= 1 << (rangeBit - 96);
    else throw new Error("Unicode ranges bits > 123 are reserved for internal usage");
    if (glyph.name !== ".notdef") {
      var glyphMetrics = glyph.getMetrics();
      xMins.push(glyphMetrics.xMin);
      yMins.push(glyphMetrics.yMin);
      xMaxs.push(glyphMetrics.xMax);
      yMaxs.push(glyphMetrics.yMax);
      leftSideBearings.push(glyphMetrics.leftSideBearing);
      rightSideBearings.push(glyphMetrics.rightSideBearing);
      advanceWidths.push(glyph.advanceWidth);
    }
  }
  var fontMetrics = {
    xMin: Math.min.apply(null, xMins),
    yMin: Math.min.apply(null, yMins),
    xMax: Math.max.apply(null, xMaxs),
    yMax: Math.max.apply(null, yMaxs),
    advanceWidthMax: Math.max.apply(null, advanceWidths),
    advanceWidthAvg: average(advanceWidths),
    minLeftSideBearing: Math.min.apply(null, leftSideBearings),
    maxLeftSideBearing: Math.max.apply(null, leftSideBearings),
    minRightSideBearing: Math.min.apply(null, rightSideBearings),
  };
  fontMetrics.ascender = font.ascender;
  fontMetrics.descender = font.descender;
  var headTable = headTableCodec.make({
    flags: 3,
    unitsPerEm: font.unitsPerEm,
    xMin: fontMetrics.xMin,
    yMin: fontMetrics.yMin,
    xMax: fontMetrics.xMax,
    yMax: fontMetrics.yMax,
    lowestRecPPEM: 3,
    createdTimestamp: font.createdTimestamp,
  });
  var hheaData = hheaTable.make({
    ascender: fontMetrics.ascender,
    descender: fontMetrics.descender,
    advanceWidthMax: fontMetrics.advanceWidthMax,
    minLeftSideBearing: fontMetrics.minLeftSideBearing,
    minRightSideBearing: fontMetrics.minRightSideBearing,
    xMaxExtent: fontMetrics.maxLeftSideBearing + (fontMetrics.xMax - fontMetrics.xMin),
    numberOfHMetrics: font.glyphs.length,
  });
  var maxpTable = maxp.make(font.glyphs.length);
  var os2 = os2Table.make(
    Object.assign(
      {
        xAvgCharWidth: Math.round(fontMetrics.advanceWidthAvg),
        usFirstCharIndex: firstCharIndex,
        usLastCharIndex: lastCharIndex,
        ulUnicodeRange1: unicodeRange1,
        ulUnicodeRange2: unicodeRange2,
        ulUnicodeRange3: unicodeRange3,
        ulUnicodeRange4: unicodeRange4,
        sTypoAscender: fontMetrics.ascender,
        sTypoDescender: fontMetrics.descender,
        sTypoLineGap: 0,
        usWinAscent: fontMetrics.yMax,
        usWinDescent: Math.abs(fontMetrics.yMin),
        ulCodePageRange1: 1,
        sxHeight: metricsForChar(font, "xyvw", { yMax: Math.round(fontMetrics.ascender / 2) }).yMax,
        sCapHeight: metricsForChar(font, "HIKLEFJMNTZBDPRAGOQSUVWXY", fontMetrics).yMax,
        usDefaultChar: font.hasChar(" ") ? 32 : 0,
        usBreakChar: font.hasChar(" ") ? 32 : 0,
      },
      font.tables.os2,
    ),
  );
  var hmtx = hmtxTable.make(font.glyphs);
  var cmapTable = cmap.make(font.glyphs);
  var englishName = font.getEnglishName("fontFamily");
  var subfamilyName = font.getEnglishName("fontSubfamily");
  var fullName = englishName + " " + subfamilyName;
  var postScriptName = font.getEnglishName("postScriptName");
  if (!postScriptName) {
    postScriptName = englishName.replace(/\s/g, "") + "-" + subfamilyName;
  }
  var names = {};
  for (var nameKey in font.names) names[nameKey] = font.names[nameKey];
  if (!names.uniqueID) {
    names.uniqueID = { en: font.getEnglishName("manufacturer") + ":" + fullName };
  }
  if (!names.postScriptName) {
    names.postScriptName = { en: postScriptName };
  }
  if (!names.preferredFamily) {
    names.preferredFamily = font.names.fontFamily;
  }
  if (!names.preferredSubfamily) {
    names.preferredSubfamily = font.names.fontSubfamily;
  }
  var languageTags = [];
  var nameData = nameTable.make(names, languageTags);
  var ltag = languageTags.length > 0 ? ltagTable.make(languageTags) : void 0;
  var post = postTable.make();
  var cff = cffTable.make(font.glyphs, {
    version: font.getEnglishName("version"),
    fullName,
    familyName: englishName,
    weightName: subfamilyName,
    postScriptName,
    unitsPerEm: font.unitsPerEm,
    fontBBox: [0, fontMetrics.yMin, fontMetrics.ascender, fontMetrics.advanceWidthMax],
  });
  var meta = font.metas && Object.keys(font.metas).length > 0 ? metaTable.make(font.metas) : void 0;
  var sfntTables = [headTable, hheaData, maxpTable, os2, nameData, cmapTable, post, cff, hmtx];
  if (ltag) {
    sfntTables.push(ltag);
  }
  if (font.tables.gsub) {
    sfntTables.push(gsubTable.make(font.tables.gsub));
  }
  if (meta) {
    sfntTables.push(meta);
  }
  for (
    var sfntTable = makeSfntTable(sfntTables),
      encoded = sfntTable.encode(),
      checkSum = computeCheckSum(encoded),
      fields = sfntTable.fields,
      foundHead = false,
      fieldIndex = 0;
    fieldIndex < fields.length;
    fieldIndex += 1
  )
    if (fields[fieldIndex].name === "head table") {
      fields[fieldIndex].value.checkSumAdjustment = 2981146554 - checkSum;
      foundHead = true;
      break;
    }
  if (!foundHead) throw new Error("Could not find head table with checkSum to adjust.");
  return sfntTable;
}
__name(fontToSfntTable, "fontToSfntTable");
