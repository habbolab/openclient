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
Parser.prototype.parseLookupList = function (i) {
  return (
    this.parsePointer(
      Parser.list(
        Parser.pointer(function () {
          var e = this.parseUShort();
          check.argument(1 <= e && e <= 9, "GPOS/GSUB lookup type " + e + " unknown.");
          var t = this.parseUShort();
          var r = t & 16;
          return {
            lookupType: e,
            lookupFlag: t,
            subtables: this.parseList(Parser.pointer(i[e])),
            markFilteringSet: r ? this.parseUShort() : void 0,
          };
        }),
      ),
    ) || []
  );
};
Parser.prototype.parseFeatureVariationsList = function () {
  return (
    this.parsePointer32(function () {
      var i = this.parseUShort();
      var e = this.parseUShort();
      check.argument(i === 1 && e < 1, "GPOS/GSUB feature variations table unknown.");
      var t = this.parseRecordList32({
        conditionSetOffset: Parser.offset32,
        featureTableSubstitutionOffset: Parser.offset32,
      });
      return t;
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
function parseCmapTableFormat12(i, e) {
  e.parseUShort();
  i.length = e.parseULong();
  i.language = e.parseULong();
  var t;
  i.groupCount = t = e.parseULong();
  i.glyphIndexMap = {};
  for (var r = 0; r < t; r += 1)
    for (var a = e.parseULong(), s = e.parseULong(), o = e.parseULong(), d = a; d <= s; d += 1) {
      i.glyphIndexMap[d] = o;
      o++;
    }
}
__name(parseCmapTableFormat12, "parseCmapTableFormat12");
function parseCmapTableFormat4(i, e, t, r, a) {
  i.length = e.parseUShort();
  i.language = e.parseUShort();
  var s;
  i.segCount = s = e.parseUShort() >> 1;
  e.skip("uShort", 3);
  i.glyphIndexMap = {};
  for (
    var o = new opentypeParse.Parser(t, r + a + 14),
      d = new opentypeParse.Parser(t, r + a + 16 + s * 2),
      c = new opentypeParse.Parser(t, r + a + 16 + s * 4),
      f = new opentypeParse.Parser(t, r + a + 16 + s * 6),
      l = r + a + 16 + s * 8,
      b = 0;
    b < s - 1;
    b += 1
  )
    for (
      var _ = void 0, u = o.parseUShort(), p = d.parseUShort(), m = c.parseShort(), v = f.parseUShort(), w = p;
      w <= u;
      w += 1
    ) {
      if (v !== 0) {
        l = f.offset + f.relativeOffset - 2;
        l += v;
        l += (w - p) * 2;
        _ = opentypeParse.getUShort(t, l);
        if (_ !== 0) {
          _ = (_ + m) & 65535;
        }
      } else {
        _ = (w + m) & 65535;
      }
      i.glyphIndexMap[w] = _;
    }
}
__name(parseCmapTableFormat4, "parseCmapTableFormat4");
function parseCmapTable(i, e) {
  var t = {};
  t.version = opentypeParse.getUShort(i, e);
  check.argument(t.version === 0, "cmap table version should be 0.");
  t.numTables = opentypeParse.getUShort(i, e + 2);
  for (var r = -1, a = t.numTables - 1; a >= 0; a -= 1) {
    var s = opentypeParse.getUShort(i, e + 4 + a * 8);
    var o = opentypeParse.getUShort(i, e + 4 + a * 8 + 2);
    if (
      (s === 3 && (o === 0 || o === 1 || o === 10)) ||
      (s === 0 && (o === 0 || o === 1 || o === 2 || o === 3 || o === 4))
    ) {
      r = opentypeParse.getULong(i, e + 4 + a * 8 + 4);
      break;
    }
  }
  if (r === -1) throw new Error("No valid cmap sub-tables found.");
  var d = new opentypeParse.Parser(i, e + r);
  t.format = d.parseUShort();
  if (t.format === 12) parseCmapTableFormat12(t, d);
  else if (t.format === 4) parseCmapTableFormat4(t, d, i, e, r);
  else throw new Error("Only format 4 and 12 cmap tables are supported (found format " + t.format + ").");
  return t;
}
__name(parseCmapTable, "parseCmapTable");
function addSegment(i, e, t) {
  i.segments.push({ end: e, start: e, delta: -(e - t), offset: 0, glyphIndex: t });
}
__name(addSegment, "addSegment");
function addTerminatorSegment(i) {
  i.segments.push({ end: 65535, start: 65535, delta: 1, offset: 0 });
}
__name(addTerminatorSegment, "addTerminatorSegment");
function makeCmapTable(i) {
  var e = true;
  var t;
  for (t = i.length - 1; t > 0; t -= 1) {
    var r = i.get(t);
    if (r.unicode > 65535) {
      e = false;
      break;
    }
  }
  var a = [
    { name: "version", type: "USHORT", value: 0 },
    { name: "numTables", type: "USHORT", value: e ? 1 : 2 },
    { name: "platformID", type: "USHORT", value: 3 },
    { name: "encodingID", type: "USHORT", value: 1 },
    { name: "offset", type: "ULONG", value: e ? 12 : 20 },
  ];
  if (!e) {
    a = a.concat([
      { name: "cmap12PlatformID", type: "USHORT", value: 3 },
      { name: "cmap12EncodingID", type: "USHORT", value: 10 },
      { name: "cmap12Offset", type: "ULONG", value: 0 },
    ]);
  }
  a = a.concat([
    { name: "format", type: "USHORT", value: 4 },
    { name: "cmap4Length", type: "USHORT", value: 0 },
    { name: "language", type: "USHORT", value: 0 },
    { name: "segCountX2", type: "USHORT", value: 0 },
    { name: "searchRange", type: "USHORT", value: 0 },
    { name: "entrySelector", type: "USHORT", value: 0 },
    { name: "rangeShift", type: "USHORT", value: 0 },
  ]);
  var s = new table.Table("cmap", a);
  for (s.segments = [], t = 0; t < i.length; t += 1) {
    for (var o = i.get(t), d = 0; d < o.unicodes.length; d += 1) addSegment(s, o.unicodes[d], t);
    s.segments = s.segments.sort(function (I, C) {
      return I.start - C.start;
    });
  }
  addTerminatorSegment(s);
  var length = s.segments.length;
  var f = 0;
  var l = [];
  var b = [];
  var _ = [];
  var u = [];
  var p = [];
  var m = [];
  for (t = 0; t < length; t += 1) {
    var v = s.segments[t];
    if (v.end <= 65535 && v.start <= 65535) {
      l = l.concat({ name: "end_" + t, type: "USHORT", value: v.end });
      b = b.concat({ name: "start_" + t, type: "USHORT", value: v.start });
      _ = _.concat({ name: "idDelta_" + t, type: "SHORT", value: v.delta });
      u = u.concat({ name: "idRangeOffset_" + t, type: "USHORT", value: v.offset });
      if (v.glyphId !== void 0) {
        p = p.concat({ name: "glyph_" + t, type: "USHORT", value: v.glyphId });
      }
    } else {
      f += 1;
    }
    if (!e && v.glyphIndex !== void 0) {
      m = m.concat({ name: "cmap12Start_" + t, type: "ULONG", value: v.start });
      m = m.concat({ name: "cmap12End_" + t, type: "ULONG", value: v.end });
      m = m.concat({ name: "cmap12Glyph_" + t, type: "ULONG", value: v.glyphIndex });
    }
  }
  s.segCountX2 = (length - f) * 2;
  s.searchRange = Math.pow(2, Math.floor(Math.log(length - f) / Math.log(2))) * 2;
  s.entrySelector = Math.log(s.searchRange / 2) / Math.log(2);
  s.rangeShift = s.segCountX2 - s.searchRange;
  s.fields = s.fields.concat(l);
  s.fields.push({ name: "reservedPad", type: "USHORT", value: 0 });
  s.fields = s.fields.concat(b);
  s.fields = s.fields.concat(_);
  s.fields = s.fields.concat(u);
  s.fields = s.fields.concat(p);
  s.cmap4Length = 14 + l.length * 2 + 2 + b.length * 2 + _.length * 2 + u.length * 2 + p.length * 2;
  if (!e) {
    var w = 16 + m.length * 4;
    s.cmap12Offset = 20 + s.cmap4Length;
    s.fields = s.fields.concat([
      { name: "cmap12Format", type: "USHORT", value: 12 },
      { name: "cmap12Reserved", type: "USHORT", value: 0 },
      { name: "cmap12Length", type: "ULONG", value: w },
      { name: "cmap12Language", type: "ULONG", value: 0 },
      { name: "cmap12nGroups", type: "ULONG", value: m.length / 3 },
    ]);
    s.fields = s.fields.concat(m);
  }
  return s;
}
__name(makeCmapTable, "makeCmapTable");
