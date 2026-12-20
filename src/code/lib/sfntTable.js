var sfntTable = { make: makeSfntTable, fontToTable: fontToSfntTable, computeCheckSum: computeCheckSum };
function searchTag(records, tag) {
  for (var low = 0, high = records.length - 1; low <= high;) {
    var mid = (low + high) >>> 1;
    var midTag = records[mid].tag;
    if (midTag === tag) return mid;
    if (midTag < tag) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return -low - 1;
}
__name(searchTag, "searchTag");
function binSearch(values, target) {
  for (var low = 0, high = values.length - 1; low <= high;) {
    var mid = (low + high) >>> 1;
    var midValue = values[mid];
    if (midValue === target) return mid;
    if (midValue < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return -low - 1;
}
__name(binSearch, "binSearch");
function searchRange(ranges, glyphId) {
  for (var range, low = 0, high = ranges.length - 1; low <= high;) {
    var mid = (low + high) >>> 1;
    range = ranges[mid];
    var start = range.start;
    if (start === glyphId) return range;
    if (start < glyphId) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  if (low > 0) {
    range = ranges[low - 1];
    return glyphId > range.end ? 0 : range;
  }
}
__name(searchRange, "searchRange");
function Layout(font, tableName) {
  this.font = font;
  this.tableName = tableName;
}
__name(Layout, "Layout");
Layout.prototype = {
  searchTag: searchTag,
  binSearch: binSearch,
  getTable: __name(function (create) {
    var layoutTable = this.font.tables[this.tableName];
    if (!layoutTable && create) {
      layoutTable = this.font.tables[this.tableName] = this.createDefaultTable();
    }
    return layoutTable;
  }, "getTable"),
  getScriptNames: __name(function () {
    var table = this.getTable();
    return table
      ? table.scripts.map(function (script) {
          return script.tag;
        })
      : [];
  }, "getScriptNames"),
  getDefaultScriptName: __name(function () {
    var table = this.getTable();
    if (table) {
      for (var hasLatn = false, i = 0; i < table.scripts.length; i++) {
        var tag = table.scripts[i].tag;
        if (tag === "DFLT") return tag;
        if (tag === "latn") {
          hasLatn = true;
        }
      }
      if (hasLatn) return "latn";
    }
  }, "getDefaultScriptName"),
  getScriptTable: __name(function (scriptTag, create) {
    var table = this.getTable(create);
    if (table) {
      scriptTag = scriptTag || "DFLT";
      var scripts = table.scripts;
      var index = searchTag(table.scripts, scriptTag);
      if (index >= 0) return scripts[index].script;
      if (create) {
        var scriptRecord = {
          tag: scriptTag,
          script: { defaultLangSys: { reserved: 0, reqFeatureIndex: 65535, featureIndexes: [] }, langSysRecords: [] },
        };
        scripts.splice(-1 - index, 0, scriptRecord);
        return scriptRecord.script;
      }
    }
  }, "getScriptTable"),
  getLangSysTable: __name(function (scriptTag, langTag, create) {
    var scriptTable = this.getScriptTable(scriptTag, create);
    if (scriptTable) {
      if (!langTag || langTag === "dflt" || langTag === "DFLT") return scriptTable.defaultLangSys;
      var index = searchTag(scriptTable.langSysRecords, langTag);
      if (index >= 0) return scriptTable.langSysRecords[index].langSys;
      if (create) {
        var langSysRecord = { tag: langTag, langSys: { reserved: 0, reqFeatureIndex: 65535, featureIndexes: [] } };
        scriptTable.langSysRecords.splice(-1 - index, 0, langSysRecord);
        return langSysRecord.langSys;
      }
    }
  }, "getLangSysTable"),
  getFeatureTable: __name(function (scriptTag, langTag, featureTag, create) {
    var langSysTable = this.getLangSysTable(scriptTag, langTag, create);
    if (langSysTable) {
      for (
        var featureRecord,
          featureIndexes = langSysTable.featureIndexes,
          features = this.font.tables[this.tableName].features,
          i = 0;
        i < featureIndexes.length;
        i++
      )
        if (((featureRecord = features[featureIndexes[i]]), featureRecord.tag === featureTag))
          return featureRecord.feature;
      if (create) {
        var length = features.length;
        check.assert(
          length === 0 || featureTag >= features[length - 1].tag,
          "Features must be added in alphabetical order.",
        );
        featureRecord = { tag: featureTag, feature: { params: 0, lookupListIndexes: [] } };
        features.push(featureRecord);
        featureIndexes.push(length);
        return featureRecord.feature;
      }
    }
  }, "getFeatureTable"),
  getLookupTables: __name(function (scriptTag, langTag, featureTag, lookupType, create) {
    var featureTable = this.getFeatureTable(scriptTag, langTag, featureTag, create);
    var lookupTables = [];
    if (featureTable) {
      for (
        var lookup,
          lookupListIndexes = featureTable.lookupListIndexes,
          lookups = this.font.tables[this.tableName].lookups,
          i = 0;
        i < lookupListIndexes.length;
        i++
      ) {
        lookup = lookups[lookupListIndexes[i]];
        if (lookup.lookupType === lookupType) {
          lookupTables.push(lookup);
        }
      }
      if (lookupTables.length === 0 && create) {
        lookup = { lookupType, lookupFlag: 0, subtables: [], markFilteringSet: void 0 };
        var length = lookups.length;
        lookups.push(lookup);
        lookupListIndexes.push(length);
        return [lookup];
      }
    }
    return lookupTables;
  }, "getLookupTables"),
  getGlyphClass: __name(function (classDef, glyphId) {
    switch (classDef.format) {
      case 1:
        return classDef.startGlyph <= glyphId && glyphId < classDef.startGlyph + classDef.classes.length
          ? classDef.classes[glyphId - classDef.startGlyph]
          : 0;
      case 2:
        var range = searchRange(classDef.ranges, glyphId);
        return range ? range.classId : 0;
    }
  }, "getGlyphClass"),
  getCoverageIndex: __name(function (coverage, glyphId) {
    switch (coverage.format) {
      case 1:
        var index = binSearch(coverage.glyphs, glyphId);
        return index >= 0 ? index : -1;
      case 2:
        var range = searchRange(coverage.ranges, glyphId);
        return range ? range.index + glyphId - range.start : -1;
    }
  }, "getCoverageIndex"),
  expandCoverage: __name(function (coverage) {
    if (coverage.format === 1) return coverage.glyphs;
    for (var glyphs = [], ranges = coverage.ranges, i = 0; i < ranges.length; i++)
      for (var range = ranges[i], start = range.start, end = range.end, glyphId = start; glyphId <= end; glyphId++)
        glyphs.push(glyphId);
    return glyphs;
  }, "expandCoverage"),
};
function Position(font) {
  Layout.call(this, font, "gpos");
}
__name(Position, "Position");
Position.prototype = Layout.prototype;
Position.prototype.init = function () {
  var defaultScriptName = this.getDefaultScriptName();
  this.defaultKerningTables = this.getKerningTables(defaultScriptName);
};
Position.prototype.getKerningValue = function (kerningLookups, leftGlyph, rightGlyph) {
  for (var i = 0; i < kerningLookups.length; i++)
    for (
      var subtables = kerningLookups[i].subtables, subtableIndex = 0;
      subtableIndex < subtables.length;
      subtableIndex++
    ) {
      var subtable = subtables[subtableIndex];
      var coverageIndex = this.getCoverageIndex(subtable.coverage, leftGlyph);
      if (!(coverageIndex < 0))
        switch (subtable.posFormat) {
          case 1:
            for (
              var pairSet = subtable.pairSets[coverageIndex], pairIndex = 0;
              pairIndex < pairSet.length;
              pairIndex++
            ) {
              var pair = pairSet[pairIndex];
              if (pair.secondGlyph === rightGlyph) return (pair.value1 && pair.value1.xAdvance) || 0;
            }
            break;
          case 2:
            var class1 = this.getGlyphClass(subtable.classDef1, leftGlyph);
            var class2 = this.getGlyphClass(subtable.classDef2, rightGlyph);
            var classRecord = subtable.classRecords[class1][class2];
            return (classRecord.value1 && classRecord.value1.xAdvance) || 0;
        }
    }
  return 0;
};
Position.prototype.getKerningTables = function (scriptTag, langTag) {
  if (this.font.tables.gpos) return this.getLookupTables(scriptTag, langTag, "kern", 2);
};
function Substitution(font) {
  Layout.call(this, font, "gsub");
}
__name(Substitution, "Substitution");
function arraysEqual(first, second) {
  var length = first.length;
  if (length !== second.length) return false;
  for (var i = 0; i < length; i++) if (first[i] !== second[i]) return false;
  return true;
}
__name(arraysEqual, "arraysEqual");
function getSubstFormat(lookupTable, substFormat, defaultSubtable) {
  for (var subtables = lookupTable.subtables, i = 0; i < subtables.length; i++) {
    var subtable = subtables[i];
    if (subtable.substFormat === substFormat) return subtable;
  }
  if (defaultSubtable) {
    subtables.push(defaultSubtable);
    return defaultSubtable;
  }
}
__name(getSubstFormat, "getSubstFormat");
Substitution.prototype = Layout.prototype;
Substitution.prototype.createDefaultTable = function () {
  return {
    version: 1,
    scripts: [
      {
        tag: "DFLT",
        script: { defaultLangSys: { reserved: 0, reqFeatureIndex: 65535, featureIndexes: [] }, langSysRecords: [] },
      },
    ],
    features: [],
    lookups: [],
  };
};
Substitution.prototype.getSingle = function (featureTag, scriptTag, langTag) {
  for (
    var substitutions = [], lookupTables = this.getLookupTables(scriptTag, langTag, featureTag, 1), i = 0;
    i < lookupTables.length;
    i++
  )
    for (
      var subtables = lookupTables[i].subtables, subtableIndex = 0;
      subtableIndex < subtables.length;
      subtableIndex++
    ) {
      var subtable = subtables[subtableIndex];
      var glyphs = this.expandCoverage(subtable.coverage);
      var glyphIndex = void 0;
      if (subtable.substFormat === 1) {
        var deltaGlyphId = subtable.deltaGlyphId;
        for (glyphIndex = 0; glyphIndex < glyphs.length; glyphIndex++) {
          var glyphId = glyphs[glyphIndex];
          substitutions.push({ sub: glyphId, by: glyphId + deltaGlyphId });
        }
      } else {
        var substitute = subtable.substitute;
        for (glyphIndex = 0; glyphIndex < glyphs.length; glyphIndex++)
          substitutions.push({ sub: glyphs[glyphIndex], by: substitute[glyphIndex] });
      }
    }
  return substitutions;
};
Substitution.prototype.getMultiple = function (featureTag, scriptTag, langTag) {
  for (
    var substitutions = [], lookupTables = this.getLookupTables(scriptTag, langTag, featureTag, 2), i = 0;
    i < lookupTables.length;
    i++
  )
    for (
      var subtables = lookupTables[i].subtables, subtableIndex = 0;
      subtableIndex < subtables.length;
      subtableIndex++
    ) {
      var subtable = subtables[subtableIndex];
      var glyphs = this.expandCoverage(subtable.coverage);
      var glyphIndex = void 0;
      for (glyphIndex = 0; glyphIndex < glyphs.length; glyphIndex++) {
        var glyphId = glyphs[glyphIndex];
        var sequence = subtable.sequences[glyphIndex];
        substitutions.push({ sub: glyphId, by: sequence });
      }
    }
  return substitutions;
};
Substitution.prototype.getAlternates = function (featureTag, scriptTag, langTag) {
  for (
    var substitutions = [], lookupTables = this.getLookupTables(scriptTag, langTag, featureTag, 3), i = 0;
    i < lookupTables.length;
    i++
  )
    for (
      var subtables = lookupTables[i].subtables, subtableIndex = 0;
      subtableIndex < subtables.length;
      subtableIndex++
    )
      for (
        var subtable = subtables[subtableIndex],
          glyphs = this.expandCoverage(subtable.coverage),
          alternateSets = subtable.alternateSets,
          glyphIndex = 0;
        glyphIndex < glyphs.length;
        glyphIndex++
      )
        substitutions.push({ sub: glyphs[glyphIndex], by: alternateSets[glyphIndex] });
  return substitutions;
};
Substitution.prototype.getLigatures = function (featureTag, scriptTag, langTag) {
  for (
    var substitutions = [], lookupTables = this.getLookupTables(scriptTag, langTag, featureTag, 4), i = 0;
    i < lookupTables.length;
    i++
  )
    for (
      var subtables = lookupTables[i].subtables, subtableIndex = 0;
      subtableIndex < subtables.length;
      subtableIndex++
    )
      for (
        var subtable = subtables[subtableIndex],
          glyphs = this.expandCoverage(subtable.coverage),
          ligatureSets = subtable.ligatureSets,
          glyphIndex = 0;
        glyphIndex < glyphs.length;
        glyphIndex++
      )
        for (
          var firstGlyph = glyphs[glyphIndex], ligatureSet = ligatureSets[glyphIndex], ligatureIndex = 0;
          ligatureIndex < ligatureSet.length;
          ligatureIndex++
        ) {
          var ligature = ligatureSet[ligatureIndex];
          substitutions.push({ sub: [firstGlyph].concat(ligature.components), by: ligature.ligGlyph });
        }
  return substitutions;
};
Substitution.prototype.addSingle = function (featureTag, substitution, scriptTag, langTag) {
  var lookupTable = this.getLookupTables(scriptTag, langTag, featureTag, 1, true)[0];
  var substFormat = getSubstFormat(lookupTable, 2, {
    substFormat: 2,
    coverage: { format: 1, glyphs: [] },
    substitute: [],
  });
  check.assert(
    substFormat.coverage.format === 1,
    "Single: unable to modify coverage table format " + substFormat.coverage.format,
  );
  var sub = substitution.sub;
  var index = this.binSearch(substFormat.coverage.glyphs, sub);
  if (index < 0) {
    index = -1 - index;
    substFormat.coverage.glyphs.splice(index, 0, sub);
    substFormat.substitute.splice(index, 0, 0);
  }
  substFormat.substitute[index] = substitution.by;
};
Substitution.prototype.addMultiple = function (featureTag, substitution, scriptTag, langTag) {
  check.assert(
    substitution.by instanceof Array && substitution.by.length > 1,
    'Multiple: "by" must be an array of two or more ids',
  );
  var lookupTable = this.getLookupTables(scriptTag, langTag, featureTag, 2, true)[0];
  var substFormat = getSubstFormat(lookupTable, 1, {
    substFormat: 1,
    coverage: { format: 1, glyphs: [] },
    sequences: [],
  });
  check.assert(
    substFormat.coverage.format === 1,
    "Multiple: unable to modify coverage table format " + substFormat.coverage.format,
  );
  var sub = substitution.sub;
  var index = this.binSearch(substFormat.coverage.glyphs, sub);
  if (index < 0) {
    index = -1 - index;
    substFormat.coverage.glyphs.splice(index, 0, sub);
    substFormat.sequences.splice(index, 0, 0);
  }
  substFormat.sequences[index] = substitution.by;
};
Substitution.prototype.addAlternate = function (featureTag, substitution, scriptTag, langTag) {
  var lookupTable = this.getLookupTables(scriptTag, langTag, featureTag, 3, true)[0];
  var substFormat = getSubstFormat(lookupTable, 1, {
    substFormat: 1,
    coverage: { format: 1, glyphs: [] },
    alternateSets: [],
  });
  check.assert(
    substFormat.coverage.format === 1,
    "Alternate: unable to modify coverage table format " + substFormat.coverage.format,
  );
  var sub = substitution.sub;
  var index = this.binSearch(substFormat.coverage.glyphs, sub);
  if (index < 0) {
    index = -1 - index;
    substFormat.coverage.glyphs.splice(index, 0, sub);
    substFormat.alternateSets.splice(index, 0, 0);
  }
  substFormat.alternateSets[index] = substitution.by;
};
Substitution.prototype.addLigature = function (featureTag, substitution, scriptTag, langTag) {
  var lookupTable = this.getLookupTables(scriptTag, langTag, featureTag, 4, true)[0];
  var subtable = lookupTable.subtables[0];
  if (!subtable) {
    subtable = { substFormat: 1, coverage: { format: 1, glyphs: [] }, ligatureSets: [] };
    lookupTable.subtables[0] = subtable;
  }
  check.assert(
    subtable.coverage.format === 1,
    "Ligature: unable to modify coverage table format " + subtable.coverage.format,
  );
  var firstGlyph = substitution.sub[0];
  var components = substitution.sub.slice(1);
  var ligature = { ligGlyph: substitution.by, components };
  var index = this.binSearch(subtable.coverage.glyphs, firstGlyph);
  if (index >= 0) {
    for (var ligatureSet = subtable.ligatureSets[index], i = 0; i < ligatureSet.length; i++)
      if (arraysEqual(ligatureSet[i].components, components)) return;
    ligatureSet.push(ligature);
  } else {
    index = -1 - index;
    subtable.coverage.glyphs.splice(index, 0, firstGlyph);
    subtable.ligatureSets.splice(index, 0, [ligature]);
  }
};
Substitution.prototype.getFeature = function (featureTag, scriptTag, langTag) {
  if (/ss\d\d/.test(featureTag)) return this.getSingle(featureTag, scriptTag, langTag);
  switch (featureTag) {
    case "aalt":
    case "salt":
      return this.getSingle(featureTag, scriptTag, langTag).concat(this.getAlternates(featureTag, scriptTag, langTag));
    case "dlig":
    case "liga":
    case "rlig":
      return this.getLigatures(featureTag, scriptTag, langTag);
    case "ccmp":
      return this.getMultiple(featureTag, scriptTag, langTag).concat(this.getLigatures(featureTag, scriptTag, langTag));
    case "stch":
      return this.getMultiple(featureTag, scriptTag, langTag);
  }
};
Substitution.prototype.add = function (featureTag, substitution, scriptTag, langTag) {
  if (/ss\d\d/.test(featureTag)) return this.addSingle(featureTag, substitution, scriptTag, langTag);
  switch (featureTag) {
    case "aalt":
    case "salt":
      return typeof substitution.by == "number"
        ? this.addSingle(featureTag, substitution, scriptTag, langTag)
        : this.addAlternate(featureTag, substitution, scriptTag, langTag);
    case "dlig":
    case "liga":
    case "rlig":
      return this.addLigature(featureTag, substitution, scriptTag, langTag);
    case "ccmp":
      return substitution.by instanceof Array
        ? this.addMultiple(featureTag, substitution, scriptTag, langTag)
        : this.addLigature(featureTag, substitution, scriptTag, langTag);
  }
};
function isBrowser() {
  return typeof window < "u";
}
__name(isBrowser, "isBrowser");
function nodeBufferToArrayBuffer(nodeBuffer) {
  for (
    var arrayBuffer = new ArrayBuffer(nodeBuffer.length), uint8Array = new Uint8Array(arrayBuffer), i = 0;
    i < nodeBuffer.length;
    ++i
  )
    uint8Array[i] = nodeBuffer[i];
  return arrayBuffer;
}
__name(nodeBufferToArrayBuffer, "nodeBufferToArrayBuffer");
function arrayBufferToNodeBuffer(arrayBuffer) {
  for (
    var buffer = new Buffer(arrayBuffer.byteLength), uint8Array = new Uint8Array(arrayBuffer), i = 0;
    i < buffer.length;
    ++i
  )
    buffer[i] = uint8Array[i];
  return buffer;
}
__name(arrayBufferToNodeBuffer, "arrayBufferToNodeBuffer");
function checkArgument(condition, message) {
  if (!condition) throw message;
}
__name(checkArgument, "checkArgument");
function parseGlyphCoordinate(parser, flag, previousValue, shortVectorBitMask, sameBitMask) {
  var value;
  if ((flag & shortVectorBitMask) > 0) {
    value = parser.parseByte();
    if ((flag & sameBitMask) === 0) {
      value = -value;
    }
    value = previousValue + value;
  } else {
    if ((flag & sameBitMask) > 0) {
      value = previousValue;
    } else {
      value = previousValue + parser.parseShort();
    }
  }
  return value;
}
__name(parseGlyphCoordinate, "parseGlyphCoordinate");
function parseGlyph(glyph, data, start) {
  var parser = new opentypeParse.Parser(data, start);
  glyph.numberOfContours = parser.parseShort();
  glyph._xMin = parser.parseShort();
  glyph._yMin = parser.parseShort();
  glyph._xMax = parser.parseShort();
  glyph._yMax = parser.parseShort();
  var flags;
  var flag;
  if (glyph.numberOfContours > 0) {
    for (var endPointIndices = (glyph.endPointIndices = []), i = 0; i < glyph.numberOfContours; i += 1)
      endPointIndices.push(parser.parseUShort());
    glyph.instructionLength = parser.parseUShort();
    glyph.instructions = [];
    for (var instructionIndex = 0; instructionIndex < glyph.instructionLength; instructionIndex += 1)
      glyph.instructions.push(parser.parseByte());
    var numberOfCoordinates = endPointIndices[endPointIndices.length - 1] + 1;
    flags = [];
    for (var flagIndex = 0; flagIndex < numberOfCoordinates; flagIndex += 1)
      if (((flag = parser.parseByte()), flags.push(flag), (flag & 8) > 0))
        for (var repeatCount = parser.parseByte(), repeatIndex = 0; repeatIndex < repeatCount; repeatIndex += 1) {
          flags.push(flag);
          flagIndex += 1;
        }
    check.argument(flags.length === numberOfCoordinates, "Bad flags.");
    if (endPointIndices.length > 0) {
      var points = [];
      var point;
      if (numberOfCoordinates > 0) {
        for (var pointIndex = 0; pointIndex < numberOfCoordinates; pointIndex += 1) {
          flag = flags[pointIndex];
          point = {};
          point.onCurve = !!(flag & 1);
          point.lastPointOfContour = endPointIndices.indexOf(pointIndex) >= 0;
          points.push(point);
        }
        for (var currentX = 0, xIndex = 0; xIndex < numberOfCoordinates; xIndex += 1) {
          flag = flags[xIndex];
          point = points[xIndex];
          point.x = parseGlyphCoordinate(parser, flag, currentX, 2, 16);
          currentX = point.x;
        }
        for (var currentY = 0, yIndex = 0; yIndex < numberOfCoordinates; yIndex += 1) {
          flag = flags[yIndex];
          point = points[yIndex];
          point.y = parseGlyphCoordinate(parser, flag, currentY, 4, 32);
          currentY = point.y;
        }
      }
      glyph.points = points;
    } else glyph.points = [];
  } else if (glyph.numberOfContours === 0) glyph.points = [];
  else {
    glyph.isComposite = true;
    glyph.points = [];
    glyph.components = [];
    for (var moreComponents = true; moreComponents;) {
      flags = parser.parseUShort();
      var component = { glyphIndex: parser.parseUShort(), xScale: 1, scale01: 0, scale10: 0, yScale: 1, dx: 0, dy: 0 };
      if ((flags & 1) > 0) {
        if ((flags & 2) > 0) {
          component.dx = parser.parseShort();
          component.dy = parser.parseShort();
        } else {
          component.matchedPoints = [parser.parseUShort(), parser.parseUShort()];
        }
      } else {
        if ((flags & 2) > 0) {
          component.dx = parser.parseChar();
          component.dy = parser.parseChar();
        } else {
          component.matchedPoints = [parser.parseByte(), parser.parseByte()];
        }
      }
      if ((flags & 8) > 0) {
        component.xScale = component.yScale = parser.parseF2Dot14();
      } else {
        if ((flags & 64) > 0) {
          component.xScale = parser.parseF2Dot14();
          component.yScale = parser.parseF2Dot14();
        } else {
          if ((flags & 128) > 0) {
            component.xScale = parser.parseF2Dot14();
            component.scale01 = parser.parseF2Dot14();
            component.scale10 = parser.parseF2Dot14();
            component.yScale = parser.parseF2Dot14();
          }
        }
      }
      glyph.components.push(component);
      moreComponents = !!(flags & 32);
    }
    if (flags & 256) {
      glyph.instructionLength = parser.parseUShort();
      glyph.instructions = [];
      for (var k = 0; k < glyph.instructionLength; k += 1) glyph.instructions.push(parser.parseByte());
    }
  }
}
__name(parseGlyph, "parseGlyph");
function transformPoints(points, transform) {
  for (var transformedPoints = [], i = 0; i < points.length; i += 1) {
    var point = points[i];
    var transformedPoint = {
      x: transform.xScale * point.x + transform.scale01 * point.y + transform.dx,
      y: transform.scale10 * point.x + transform.yScale * point.y + transform.dy,
      onCurve: point.onCurve,
      lastPointOfContour: point.lastPointOfContour,
    };
    transformedPoints.push(transformedPoint);
  }
  return transformedPoints;
}
__name(transformPoints, "transformPoints");
function getContours(points) {
  for (var contours = [], currentContour = [], i = 0; i < points.length; i += 1) {
    var point = points[i];
    currentContour.push(point);
    if (point.lastPointOfContour) {
      contours.push(currentContour);
      currentContour = [];
    }
  }
  check.argument(currentContour.length === 0, "There are still points left in the current contour.");
  return contours;
}
__name(getContours, "getContours");
function getPath(points) {
  var path = new Path();
  if (!points) return path;
  for (var contours = getContours(points), i = 0; i < contours.length; ++i) {
    var contour = contours[i];
    var previous = null;
    var current = contour[contour.length - 1];
    var next = contour[0];
    if (current.onCurve) path.moveTo(current.x, current.y);
    else if (next.onCurve) path.moveTo(next.x, next.y);
    else {
      var midPoint = { x: (current.x + next.x) * 0.5, y: (current.y + next.y) * 0.5 };
      path.moveTo(midPoint.x, midPoint.y);
    }
    for (var pointIndex = 0; pointIndex < contour.length; ++pointIndex)
      if (
        ((previous = current), (current = next), (next = contour[(pointIndex + 1) % contour.length]), current.onCurve)
      )
        path.lineTo(current.x, current.y);
      else {
        var startPoint = previous;
        var endPoint = next;
        if (!previous.onCurve) {
          startPoint = { x: (current.x + previous.x) * 0.5, y: (current.y + previous.y) * 0.5 };
        }
        if (!next.onCurve) {
          endPoint = { x: (current.x + next.x) * 0.5, y: (current.y + next.y) * 0.5 };
        }
        path.quadraticCurveTo(current.x, current.y, endPoint.x, endPoint.y);
      }
    path.closePath();
  }
  return path;
}
__name(getPath, "getPath");
function buildPath(glyphSet, glyph) {
  if (glyph.isComposite)
    for (var i = 0; i < glyph.components.length; i += 1) {
      var component = glyph.components[i];
      var componentGlyph = glyphSet.get(component.glyphIndex);
      componentGlyph.getPath();
      if (componentGlyph.points) {
        var transformedPoints = void 0;
        if (component.matchedPoints === void 0) transformedPoints = transformPoints(componentGlyph.points, component);
        else {
          if (
            component.matchedPoints[0] > glyph.points.length - 1 ||
            component.matchedPoints[1] > componentGlyph.points.length - 1
          )
            throw Error("Matched points out of range in " + glyph.name);
          var anchorPoint = glyph.points[component.matchedPoints[0]];
          var componentPoint = componentGlyph.points[component.matchedPoints[1]];
          var transform = {
            xScale: component.xScale,
            scale01: component.scale01,
            scale10: component.scale10,
            yScale: component.yScale,
            dx: 0,
            dy: 0,
          };
          componentPoint = transformPoints([componentPoint], transform)[0];
          transform.dx = anchorPoint.x - componentPoint.x;
          transform.dy = anchorPoint.y - componentPoint.y;
          transformedPoints = transformPoints(componentGlyph.points, transform);
        }
        glyph.points = glyph.points.concat(transformedPoints);
      }
    }
  return getPath(glyph.points);
}
__name(buildPath, "buildPath");
function parseGlyfTableAll(data, start, loca, font) {
  for (var glyphSet = new glyphset.GlyphSet(font), i = 0; i < loca.length - 1; i += 1) {
    var offset = loca[i];
    var nextOffset = loca[i + 1];
    if (offset !== nextOffset) {
      glyphSet.push(i, glyphset.ttfGlyphLoader(font, i, parseGlyph, data, start + offset, buildPath));
    } else {
      glyphSet.push(i, glyphset.glyphLoader(font, i));
    }
  }
  return glyphSet;
}
__name(parseGlyfTableAll, "parseGlyfTableAll");
function parseGlyfTableOnLowMemory(data, start, loca, font) {
  var glyphSet = new glyphset.GlyphSet(font);
  font._push = function (index) {
    var offset = loca[index];
    var nextOffset = loca[index + 1];
    if (offset !== nextOffset) {
      glyphSet.push(index, glyphset.ttfGlyphLoader(font, index, parseGlyph, data, start + offset, buildPath));
    } else {
      glyphSet.push(index, glyphset.glyphLoader(font, index));
    }
  };
  return glyphSet;
}
__name(parseGlyfTableOnLowMemory, "parseGlyfTableOnLowMemory");
function parseGlyfTable(data, start, loca, font, options) {
  return options.lowMemory
    ? parseGlyfTableOnLowMemory(data, start, loca, font)
    : parseGlyfTableAll(data, start, loca, font);
}
__name(parseGlyfTable, "parseGlyfTable");
