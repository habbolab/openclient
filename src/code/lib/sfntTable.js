var sfntTable = { make: makeSfntTable, fontToTable: fontToSfntTable, computeCheckSum: computeCheckSum };
function searchTag(i, e) {
  for (var t = 0, r = i.length - 1; t <= r;) {
    var a = (t + r) >>> 1;
    var s = i[a].tag;
    if (s === e) return a;
    if (s < e) {
      t = a + 1;
    } else {
      r = a - 1;
    }
  }
  return -t - 1;
}
__name(searchTag, "searchTag");
function binSearch(i, e) {
  for (var t = 0, r = i.length - 1; t <= r;) {
    var a = (t + r) >>> 1;
    var s = i[a];
    if (s === e) return a;
    if (s < e) {
      t = a + 1;
    } else {
      r = a - 1;
    }
  }
  return -t - 1;
}
__name(binSearch, "binSearch");
function searchRange(i, e) {
  for (var t, r = 0, a = i.length - 1; r <= a;) {
    var s = (r + a) >>> 1;
    t = i[s];
    var o = t.start;
    if (o === e) return t;
    if (o < e) {
      r = s + 1;
    } else {
      a = s - 1;
    }
  }
  if (r > 0) {
    t = i[r - 1];
    return e > t.end ? 0 : t;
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
  getTable: __name(function (i) {
    var e = this.font.tables[this.tableName];
    if (!e && i) {
      e = this.font.tables[this.tableName] = this.createDefaultTable();
    }
    return e;
  }, "getTable"),
  getScriptNames: __name(function () {
    var table = this.getTable();
    return table
      ? table.scripts.map(function (e) {
          return e.tag;
        })
      : [];
  }, "getScriptNames"),
  getDefaultScriptName: __name(function () {
    var table = this.getTable();
    if (table) {
      for (var e = false, i = 0; i < table.scripts.length; i++) {
        var r = table.scripts[i].tag;
        if (r === "DFLT") return r;
        if (r === "latn") {
          e = true;
        }
      }
      if (e) return "latn";
    }
  }, "getDefaultScriptName"),
  getScriptTable: __name(function (i, e) {
    var table = this.getTable(e);
    if (table) {
      i = i || "DFLT";
      var scripts = table.scripts;
      var a = searchTag(table.scripts, i);
      if (a >= 0) return scripts[a].script;
      if (e) {
        var s = {
          tag: i,
          script: { defaultLangSys: { reserved: 0, reqFeatureIndex: 65535, featureIndexes: [] }, langSysRecords: [] },
        };
        scripts.splice(-1 - a, 0, s);
        return s.script;
      }
    }
  }, "getScriptTable"),
  getLangSysTable: __name(function (i, e, t) {
    var scriptTable = this.getScriptTable(i, t);
    if (scriptTable) {
      if (!e || e === "dflt" || e === "DFLT") return scriptTable.defaultLangSys;
      var a = searchTag(scriptTable.langSysRecords, e);
      if (a >= 0) return scriptTable.langSysRecords[a].langSys;
      if (t) {
        var s = { tag: e, langSys: { reserved: 0, reqFeatureIndex: 65535, featureIndexes: [] } };
        scriptTable.langSysRecords.splice(-1 - a, 0, s);
        return s.langSys;
      }
    }
  }, "getLangSysTable"),
  getFeatureTable: __name(function (i, e, t, r) {
    var langSysTable = this.getLangSysTable(i, e, r);
    if (langSysTable) {
      for (
        var s,
          featureIndexes = langSysTable.featureIndexes,
          features = this.font.tables[this.tableName].features,
          c = 0;
        c < featureIndexes.length;
        c++
      )
        if (((s = features[featureIndexes[c]]), s.tag === t)) return s.feature;
      if (r) {
        var length = features.length;
        check.assert(length === 0 || t >= features[length - 1].tag, "Features must be added in alphabetical order.");
        s = { tag: t, feature: { params: 0, lookupListIndexes: [] } };
        features.push(s);
        featureIndexes.push(length);
        return s.feature;
      }
    }
  }, "getFeatureTable"),
  getLookupTables: __name(function (i, e, t, r, a) {
    var featureTable = this.getFeatureTable(i, e, t, a);
    var o = [];
    if (featureTable) {
      for (
        var d,
          lookupListIndexes = featureTable.lookupListIndexes,
          lookups = this.font.tables[this.tableName].lookups,
          l = 0;
        l < lookupListIndexes.length;
        l++
      ) {
        d = lookups[lookupListIndexes[l]];
        if (d.lookupType === r) {
          o.push(d);
        }
      }
      if (o.length === 0 && a) {
        d = { lookupType: r, lookupFlag: 0, subtables: [], markFilteringSet: void 0 };
        var length = lookups.length;
        lookups.push(d);
        lookupListIndexes.push(length);
        return [d];
      }
    }
    return o;
  }, "getLookupTables"),
  getGlyphClass: __name(function (i, e) {
    switch (i.format) {
      case 1:
        return i.startGlyph <= e && e < i.startGlyph + i.classes.length ? i.classes[e - i.startGlyph] : 0;
      case 2:
        var t = searchRange(i.ranges, e);
        return t ? t.classId : 0;
    }
  }, "getGlyphClass"),
  getCoverageIndex: __name(function (i, e) {
    switch (i.format) {
      case 1:
        var t = binSearch(i.glyphs, e);
        return t >= 0 ? t : -1;
      case 2:
        var r = searchRange(i.ranges, e);
        return r ? r.index + e - r.start : -1;
    }
  }, "getCoverageIndex"),
  expandCoverage: __name(function (i) {
    if (i.format === 1) return i.glyphs;
    for (var e = [], ranges = i.ranges, r = 0; r < ranges.length; r++)
      for (var a = ranges[r], s = a.start, o = a.end, d = s; d <= o; d++) e.push(d);
    return e;
  }, "expandCoverage"),
};
function Position(i) {
  Layout.call(this, i, "gpos");
}
__name(Position, "Position");
Position.prototype = Layout.prototype;
Position.prototype.init = function () {
  var defaultScriptName = this.getDefaultScriptName();
  this.defaultKerningTables = this.getKerningTables(defaultScriptName);
};
Position.prototype.getKerningValue = function (i, e, t) {
  for (var r = 0; r < i.length; r++)
    for (var a = i[r].subtables, s = 0; s < a.length; s++) {
      var o = a[s];
      var d = this.getCoverageIndex(o.coverage, e);
      if (!(d < 0))
        switch (o.posFormat) {
          case 1:
            for (var c = o.pairSets[d], f = 0; f < c.length; f++) {
              var l = c[f];
              if (l.secondGlyph === t) return (l.value1 && l.value1.xAdvance) || 0;
            }
            break;
          case 2:
            var b = this.getGlyphClass(o.classDef1, e);
            var _ = this.getGlyphClass(o.classDef2, t);
            var u = o.classRecords[b][_];
            return (u.value1 && u.value1.xAdvance) || 0;
        }
    }
  return 0;
};
Position.prototype.getKerningTables = function (i, e) {
  if (this.font.tables.gpos) return this.getLookupTables(i, e, "kern", 2);
};
function Substitution(i) {
  Layout.call(this, i, "gsub");
}
__name(Substitution, "Substitution");
function arraysEqual(i, e) {
  var length = i.length;
  if (length !== e.length) return false;
  for (var r = 0; r < length; r++) if (i[r] !== e[r]) return false;
  return true;
}
__name(arraysEqual, "arraysEqual");
function getSubstFormat(i, e, t) {
  for (var subtables = i.subtables, a = 0; a < subtables.length; a++) {
    var s = subtables[a];
    if (s.substFormat === e) return s;
  }
  if (t) {
    subtables.push(t);
    return t;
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
Substitution.prototype.getSingle = function (i, e, t) {
  for (var r = [], lookupTables = this.getLookupTables(e, t, i, 1), s = 0; s < lookupTables.length; s++)
    for (var o = lookupTables[s].subtables, d = 0; d < o.length; d++) {
      var c = o[d];
      var f = this.expandCoverage(c.coverage);
      var l = void 0;
      if (c.substFormat === 1) {
        var b = c.deltaGlyphId;
        for (l = 0; l < f.length; l++) {
          var _ = f[l];
          r.push({ sub: _, by: _ + b });
        }
      } else {
        var u = c.substitute;
        for (l = 0; l < f.length; l++) r.push({ sub: f[l], by: u[l] });
      }
    }
  return r;
};
Substitution.prototype.getMultiple = function (i, e, t) {
  for (var r = [], lookupTables = this.getLookupTables(e, t, i, 2), s = 0; s < lookupTables.length; s++)
    for (var o = lookupTables[s].subtables, d = 0; d < o.length; d++) {
      var c = o[d];
      var f = this.expandCoverage(c.coverage);
      var l = void 0;
      for (l = 0; l < f.length; l++) {
        var b = f[l];
        var _ = c.sequences[l];
        r.push({ sub: b, by: _ });
      }
    }
  return r;
};
Substitution.prototype.getAlternates = function (i, e, t) {
  for (var r = [], lookupTables = this.getLookupTables(e, t, i, 3), s = 0; s < lookupTables.length; s++)
    for (var o = lookupTables[s].subtables, d = 0; d < o.length; d++)
      for (var c = o[d], f = this.expandCoverage(c.coverage), l = c.alternateSets, b = 0; b < f.length; b++)
        r.push({ sub: f[b], by: l[b] });
  return r;
};
Substitution.prototype.getLigatures = function (i, e, t) {
  for (var r = [], lookupTables = this.getLookupTables(e, t, i, 4), s = 0; s < lookupTables.length; s++)
    for (var o = lookupTables[s].subtables, d = 0; d < o.length; d++)
      for (var c = o[d], f = this.expandCoverage(c.coverage), l = c.ligatureSets, b = 0; b < f.length; b++)
        for (var _ = f[b], u = l[b], p = 0; p < u.length; p++) {
          var m = u[p];
          r.push({ sub: [_].concat(m.components), by: m.ligGlyph });
        }
  return r;
};
Substitution.prototype.addSingle = function (i, e, t, r) {
  var a = this.getLookupTables(t, r, i, 1, true)[0];
  var substFormat = getSubstFormat(a, 2, { substFormat: 2, coverage: { format: 1, glyphs: [] }, substitute: [] });
  check.assert(
    substFormat.coverage.format === 1,
    "Single: unable to modify coverage table format " + substFormat.coverage.format,
  );
  var sub = e.sub;
  var d = this.binSearch(substFormat.coverage.glyphs, sub);
  if (d < 0) {
    d = -1 - d;
    substFormat.coverage.glyphs.splice(d, 0, sub);
    substFormat.substitute.splice(d, 0, 0);
  }
  substFormat.substitute[d] = e.by;
};
Substitution.prototype.addMultiple = function (i, e, t, r) {
  check.assert(e.by instanceof Array && e.by.length > 1, 'Multiple: "by" must be an array of two or more ids');
  var a = this.getLookupTables(t, r, i, 2, true)[0];
  var substFormat = getSubstFormat(a, 1, { substFormat: 1, coverage: { format: 1, glyphs: [] }, sequences: [] });
  check.assert(
    substFormat.coverage.format === 1,
    "Multiple: unable to modify coverage table format " + substFormat.coverage.format,
  );
  var sub = e.sub;
  var d = this.binSearch(substFormat.coverage.glyphs, sub);
  if (d < 0) {
    d = -1 - d;
    substFormat.coverage.glyphs.splice(d, 0, sub);
    substFormat.sequences.splice(d, 0, 0);
  }
  substFormat.sequences[d] = e.by;
};
Substitution.prototype.addAlternate = function (i, e, t, r) {
  var a = this.getLookupTables(t, r, i, 3, true)[0];
  var substFormat = getSubstFormat(a, 1, { substFormat: 1, coverage: { format: 1, glyphs: [] }, alternateSets: [] });
  check.assert(
    substFormat.coverage.format === 1,
    "Alternate: unable to modify coverage table format " + substFormat.coverage.format,
  );
  var sub = e.sub;
  var d = this.binSearch(substFormat.coverage.glyphs, sub);
  if (d < 0) {
    d = -1 - d;
    substFormat.coverage.glyphs.splice(d, 0, sub);
    substFormat.alternateSets.splice(d, 0, 0);
  }
  substFormat.alternateSets[d] = e.by;
};
Substitution.prototype.addLigature = function (i, e, t, r) {
  var a = this.getLookupTables(t, r, i, 4, true)[0];
  var s = a.subtables[0];
  if (!s) {
    s = { substFormat: 1, coverage: { format: 1, glyphs: [] }, ligatureSets: [] };
    a.subtables[0] = s;
  }
  check.assert(s.coverage.format === 1, "Ligature: unable to modify coverage table format " + s.coverage.format);
  var o = e.sub[0];
  var d = e.sub.slice(1);
  var c = { ligGlyph: e.by, components: d };
  var f = this.binSearch(s.coverage.glyphs, o);
  if (f >= 0) {
    for (var l = s.ligatureSets[f], b = 0; b < l.length; b++) if (arraysEqual(l[b].components, d)) return;
    l.push(c);
  } else {
    f = -1 - f;
    s.coverage.glyphs.splice(f, 0, o);
    s.ligatureSets.splice(f, 0, [c]);
  }
};
Substitution.prototype.getFeature = function (i, e, t) {
  if (/ss\d\d/.test(i)) return this.getSingle(i, e, t);
  switch (i) {
    case "aalt":
    case "salt":
      return this.getSingle(i, e, t).concat(this.getAlternates(i, e, t));
    case "dlig":
    case "liga":
    case "rlig":
      return this.getLigatures(i, e, t);
    case "ccmp":
      return this.getMultiple(i, e, t).concat(this.getLigatures(i, e, t));
    case "stch":
      return this.getMultiple(i, e, t);
  }
};
Substitution.prototype.add = function (i, e, t, r) {
  if (/ss\d\d/.test(i)) return this.addSingle(i, e, t, r);
  switch (i) {
    case "aalt":
    case "salt":
      return typeof e.by == "number" ? this.addSingle(i, e, t, r) : this.addAlternate(i, e, t, r);
    case "dlig":
    case "liga":
    case "rlig":
      return this.addLigature(i, e, t, r);
    case "ccmp":
      return e.by instanceof Array ? this.addMultiple(i, e, t, r) : this.addLigature(i, e, t, r);
  }
};
function isBrowser() {
  return typeof window < "u";
}
__name(isBrowser, "isBrowser");
function nodeBufferToArrayBuffer(i) {
  for (var arrayBuffer = new ArrayBuffer(i.length), uint8Array = new Uint8Array(arrayBuffer), r = 0; r < i.length; ++r)
    uint8Array[r] = i[r];
  return arrayBuffer;
}
__name(nodeBufferToArrayBuffer, "nodeBufferToArrayBuffer");
function arrayBufferToNodeBuffer(i) {
  for (var buffer = new Buffer(i.byteLength), uint8Array = new Uint8Array(i), r = 0; r < buffer.length; ++r)
    buffer[r] = uint8Array[r];
  return buffer;
}
__name(arrayBufferToNodeBuffer, "arrayBufferToNodeBuffer");
function checkArgument(i, e) {
  if (!i) throw e;
}
__name(checkArgument, "checkArgument");
function parseGlyphCoordinate(i, e, t, r, a) {
  var s;
  if ((e & r) > 0) {
    s = i.parseByte();
    if ((e & a) === 0) {
      s = -s;
    }
    s = t + s;
  } else {
    if ((e & a) > 0) {
      s = t;
    } else {
      s = t + i.parseShort();
    }
  }
  return s;
}
__name(parseGlyphCoordinate, "parseGlyphCoordinate");
function parseGlyph(i, e, t) {
  var r = new opentypeParse.Parser(e, t);
  i.numberOfContours = r.parseShort();
  i._xMin = r.parseShort();
  i._yMin = r.parseShort();
  i._xMax = r.parseShort();
  i._yMax = r.parseShort();
  var a;
  var s;
  if (i.numberOfContours > 0) {
    for (var o = (i.endPointIndices = []), d = 0; d < i.numberOfContours; d += 1) o.push(r.parseUShort());
    i.instructionLength = r.parseUShort();
    i.instructions = [];
    for (var c = 0; c < i.instructionLength; c += 1) i.instructions.push(r.parseByte());
    var f = o[o.length - 1] + 1;
    a = [];
    for (var l = 0; l < f; l += 1)
      if (((s = r.parseByte()), a.push(s), (s & 8) > 0))
        for (var b = r.parseByte(), _ = 0; _ < b; _ += 1) {
          a.push(s);
          l += 1;
        }
    check.argument(a.length === f, "Bad flags.");
    if (o.length > 0) {
      var u = [];
      var p;
      if (f > 0) {
        for (var m = 0; m < f; m += 1) {
          s = a[m];
          p = {};
          p.onCurve = !!(s & 1);
          p.lastPointOfContour = o.indexOf(m) >= 0;
          u.push(p);
        }
        for (var v = 0, w = 0; w < f; w += 1) {
          s = a[w];
          p = u[w];
          p.x = parseGlyphCoordinate(r, s, v, 2, 16);
          v = p.x;
        }
        for (var I = 0, C = 0; C < f; C += 1) {
          s = a[C];
          p = u[C];
          p.y = parseGlyphCoordinate(r, s, I, 4, 32);
          I = p.y;
        }
      }
      i.points = u;
    } else i.points = [];
  } else if (i.numberOfContours === 0) i.points = [];
  else {
    i.isComposite = true;
    i.points = [];
    i.components = [];
    for (var W = true; W;) {
      a = r.parseUShort();
      var T = { glyphIndex: r.parseUShort(), xScale: 1, scale01: 0, scale10: 0, yScale: 1, dx: 0, dy: 0 };
      if ((a & 1) > 0) {
        if ((a & 2) > 0) {
          T.dx = r.parseShort();
          T.dy = r.parseShort();
        } else {
          T.matchedPoints = [r.parseUShort(), r.parseUShort()];
        }
      } else {
        if ((a & 2) > 0) {
          T.dx = r.parseChar();
          T.dy = r.parseChar();
        } else {
          T.matchedPoints = [r.parseByte(), r.parseByte()];
        }
      }
      if ((a & 8) > 0) {
        T.xScale = T.yScale = r.parseF2Dot14();
      } else {
        if ((a & 64) > 0) {
          T.xScale = r.parseF2Dot14();
          T.yScale = r.parseF2Dot14();
        } else {
          if ((a & 128) > 0) {
            T.xScale = r.parseF2Dot14();
            T.scale01 = r.parseF2Dot14();
            T.scale10 = r.parseF2Dot14();
            T.yScale = r.parseF2Dot14();
          }
        }
      }
      i.components.push(T);
      W = !!(a & 32);
    }
    if (a & 256) {
      i.instructionLength = r.parseUShort();
      i.instructions = [];
      for (var k = 0; k < i.instructionLength; k += 1) i.instructions.push(r.parseByte());
    }
  }
}
__name(parseGlyph, "parseGlyph");
function transformPoints(i, e) {
  for (var t = [], r = 0; r < i.length; r += 1) {
    var a = i[r];
    var s = {
      x: e.xScale * a.x + e.scale01 * a.y + e.dx,
      y: e.scale10 * a.x + e.yScale * a.y + e.dy,
      onCurve: a.onCurve,
      lastPointOfContour: a.lastPointOfContour,
    };
    t.push(s);
  }
  return t;
}
__name(transformPoints, "transformPoints");
function getContours(i) {
  for (var e = [], t = [], r = 0; r < i.length; r += 1) {
    var a = i[r];
    t.push(a);
    if (a.lastPointOfContour) {
      e.push(t);
      t = [];
    }
  }
  check.argument(t.length === 0, "There are still points left in the current contour.");
  return e;
}
__name(getContours, "getContours");
function getPath(i) {
  var path = new Path();
  if (!i) return path;
  for (var contours = getContours(i), r = 0; r < contours.length; ++r) {
    var a = contours[r];
    var s = null;
    var o = a[a.length - 1];
    var d = a[0];
    if (o.onCurve) path.moveTo(o.x, o.y);
    else if (d.onCurve) path.moveTo(d.x, d.y);
    else {
      var c = { x: (o.x + d.x) * 0.5, y: (o.y + d.y) * 0.5 };
      path.moveTo(c.x, c.y);
    }
    for (var f = 0; f < a.length; ++f)
      if (((s = o), (o = d), (d = a[(f + 1) % a.length]), o.onCurve)) path.lineTo(o.x, o.y);
      else {
        var l = s;
        var b = d;
        if (!s.onCurve) {
          l = { x: (o.x + s.x) * 0.5, y: (o.y + s.y) * 0.5 };
        }
        if (!d.onCurve) {
          b = { x: (o.x + d.x) * 0.5, y: (o.y + d.y) * 0.5 };
        }
        path.quadraticCurveTo(o.x, o.y, b.x, b.y);
      }
    path.closePath();
  }
  return path;
}
__name(getPath, "getPath");
function buildPath(i, e) {
  if (e.isComposite)
    for (var t = 0; t < e.components.length; t += 1) {
      var r = e.components[t];
      var a = i.get(r.glyphIndex);
      a.getPath();
      if (a.points) {
        var s = void 0;
        if (r.matchedPoints === void 0) s = transformPoints(a.points, r);
        else {
          if (r.matchedPoints[0] > e.points.length - 1 || r.matchedPoints[1] > a.points.length - 1)
            throw Error("Matched points out of range in " + e.name);
          var o = e.points[r.matchedPoints[0]];
          var d = a.points[r.matchedPoints[1]];
          var c = { xScale: r.xScale, scale01: r.scale01, scale10: r.scale10, yScale: r.yScale, dx: 0, dy: 0 };
          d = transformPoints([d], c)[0];
          c.dx = o.x - d.x;
          c.dy = o.y - d.y;
          s = transformPoints(a.points, c);
        }
        e.points = e.points.concat(s);
      }
    }
  return getPath(e.points);
}
__name(buildPath, "buildPath");
function parseGlyfTableAll(i, e, t, r) {
  for (var a = new glyphset.GlyphSet(r), s = 0; s < t.length - 1; s += 1) {
    var o = t[s];
    var d = t[s + 1];
    if (o !== d) {
      a.push(s, glyphset.ttfGlyphLoader(r, s, parseGlyph, i, e + o, buildPath));
    } else {
      a.push(s, glyphset.glyphLoader(r, s));
    }
  }
  return a;
}
__name(parseGlyfTableAll, "parseGlyfTableAll");
function parseGlyfTableOnLowMemory(i, e, t, r) {
  var a = new glyphset.GlyphSet(r);
  r._push = function (s) {
    var o = t[s];
    var d = t[s + 1];
    if (o !== d) {
      a.push(s, glyphset.ttfGlyphLoader(r, s, parseGlyph, i, e + o, buildPath));
    } else {
      a.push(s, glyphset.glyphLoader(r, s));
    }
  };
  return a;
}
__name(parseGlyfTableOnLowMemory, "parseGlyfTableOnLowMemory");
function parseGlyfTable(i, e, t, r, a) {
  return a.lowMemory ? parseGlyfTableOnLowMemory(i, e, t, r) : parseGlyfTableAll(i, e, t, r);
}
__name(parseGlyfTable, "parseGlyfTable");
