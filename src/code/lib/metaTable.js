var metaTable = { parse: parseMetaTable, make: makeMetaTable };
function log2(i) {
  return (Math.log(i) / Math.log(2)) | 0;
}
__name(log2, "log2");
function computeCheckSum(i) {
  for (; i.length % 4 !== 0;) i.push(0);
  for (var e = 0, t = 0; t < i.length; t += 4) e += (i[t] << 24) + (i[t + 1] << 16) + (i[t + 2] << 8) + i[t + 3];
  e %= Math.pow(2, 32);
  return e;
}
__name(computeCheckSum, "computeCheckSum");
function makeTableRecord(i, e, t, r) {
  return new table.Record("Table Record", [
    { name: "tag", type: "TAG", value: i !== void 0 ? i : "" },
    { name: "checkSum", type: "ULONG", value: e !== void 0 ? e : 0 },
    { name: "offset", type: "ULONG", value: t !== void 0 ? t : 0 },
    { name: "length", type: "ULONG", value: r !== void 0 ? r : 0 },
  ]);
}
__name(makeTableRecord, "makeTableRecord");
function makeSfntTable(i) {
  var e = new table.Table("sfnt", [
    { name: "version", type: "TAG", value: "OTTO" },
    { name: "numTables", type: "USHORT", value: 0 },
    { name: "searchRange", type: "USHORT", value: 0 },
    { name: "entrySelector", type: "USHORT", value: 0 },
    { name: "rangeShift", type: "USHORT", value: 0 },
  ]);
  e.tables = i;
  e.numTables = i.length;
  var t = Math.pow(2, log2(e.numTables));
  e.searchRange = 16 * t;
  e.entrySelector = log2(t);
  e.rangeShift = e.numTables * 16 - e.searchRange;
  for (var r = [], a = [], s = e.sizeOf() + makeTableRecord().sizeOf() * e.numTables; s % 4 !== 0;) {
    s += 1;
    a.push({ name: "padding", type: "BYTE", value: 0 });
  }
  for (var o = 0; o < i.length; o += 1) {
    var d = i[o];
    check.argument(d.tableName.length === 4, "Table name" + d.tableName + " is invalid.");
    var c = d.sizeOf();
    var f = makeTableRecord(d.tableName, computeCheckSum(d.encode()), s, c);
    for (
      r.push({ name: f.tag + " Table Record", type: "RECORD", value: f }),
        a.push({ name: d.tableName + " table", type: "RECORD", value: d }),
        s += c,
        check.argument(!isNaN(s), "Something went wrong calculating the offset.");
      s % 4 !== 0;
    ) {
      s += 1;
      a.push({ name: "padding", type: "BYTE", value: 0 });
    }
  }
  r.sort(function (l, b) {
    return l.value.tag > b.value.tag ? 1 : -1;
  });
  e.fields = e.fields.concat(r);
  e.fields = e.fields.concat(a);
  return e;
}
__name(makeSfntTable, "makeSfntTable");
function metricsForChar(i, e, t) {
  for (var r = 0; r < e.length; r += 1) {
    var a = i.charToGlyphIndex(e[r]);
    if (a > 0) {
      var s = i.glyphs.get(a);
      return s.getMetrics();
    }
  }
  return t;
}
__name(metricsForChar, "metricsForChar");
function average(i) {
  for (var e = 0, t = 0; t < i.length; t += 1) e += i[t];
  return e / i.length;
}
__name(average, "average");
function fontToSfntTable(i) {
  for (
    var e = [], t = [], r = [], a = [], s = [], o = [], d = [], c, f = 0, l = 0, b = 0, _ = 0, u = 0, p = 0;
    p < i.glyphs.length;
    p += 1
  ) {
    var m = i.glyphs.get(p);
    var v = m.unicode | 0;
    if (isNaN(m.advanceWidth)) throw new Error("Glyph " + m.name + " (" + p + "): advanceWidth is not a number.");
    if ((c > v || c === void 0) && v > 0) {
      c = v;
    }
    if (f < v) {
      f = v;
    }
    var w = os2Table.getUnicodeRange(v);
    if (w < 32) l |= 1 << w;
    else if (w < 64) b |= 1 << (w - 32);
    else if (w < 96) _ |= 1 << (w - 64);
    else if (w < 123) u |= 1 << (w - 96);
    else throw new Error("Unicode ranges bits > 123 are reserved for internal usage");
    if (m.name !== ".notdef") {
      var I = m.getMetrics();
      e.push(I.xMin);
      t.push(I.yMin);
      r.push(I.xMax);
      a.push(I.yMax);
      o.push(I.leftSideBearing);
      d.push(I.rightSideBearing);
      s.push(m.advanceWidth);
    }
  }
  var C = {
    xMin: Math.min.apply(null, e),
    yMin: Math.min.apply(null, t),
    xMax: Math.max.apply(null, r),
    yMax: Math.max.apply(null, a),
    advanceWidthMax: Math.max.apply(null, s),
    advanceWidthAvg: average(s),
    minLeftSideBearing: Math.min.apply(null, o),
    maxLeftSideBearing: Math.max.apply(null, o),
    minRightSideBearing: Math.min.apply(null, d),
  };
  C.ascender = i.ascender;
  C.descender = i.descender;
  var W = ___tr.make({
    flags: 3,
    unitsPerEm: i.unitsPerEm,
    xMin: C.xMin,
    yMin: C.yMin,
    xMax: C.xMax,
    yMax: C.yMax,
    lowestRecPPEM: 3,
    createdTimestamp: i.createdTimestamp,
  });
  var T = hheaTable.make({
    ascender: C.ascender,
    descender: C.descender,
    advanceWidthMax: C.advanceWidthMax,
    minLeftSideBearing: C.minLeftSideBearing,
    minRightSideBearing: C.minRightSideBearing,
    xMaxExtent: C.maxLeftSideBearing + (C.xMax - C.xMin),
    numberOfHMetrics: i.glyphs.length,
  });
  var k = maxp.make(i.glyphs.length);
  var S = os2Table.make(
    Object.assign(
      {
        xAvgCharWidth: Math.round(C.advanceWidthAvg),
        usFirstCharIndex: c,
        usLastCharIndex: f,
        ulUnicodeRange1: l,
        ulUnicodeRange2: b,
        ulUnicodeRange3: _,
        ulUnicodeRange4: u,
        sTypoAscender: C.ascender,
        sTypoDescender: C.descender,
        sTypoLineGap: 0,
        usWinAscent: C.yMax,
        usWinDescent: Math.abs(C.yMin),
        ulCodePageRange1: 1,
        sxHeight: metricsForChar(i, "xyvw", { yMax: Math.round(C.ascender / 2) }).yMax,
        sCapHeight: metricsForChar(i, "HIKLEFJMNTZBDPRAGOQSUVWXY", C).yMax,
        usDefaultChar: i.hasChar(" ") ? 32 : 0,
        usBreakChar: i.hasChar(" ") ? 32 : 0,
      },
      i.tables.os2,
    ),
  );
  var V = hmtxTable.make(i.glyphs);
  var z = cmap.make(i.glyphs);
  var englishName = i.getEnglishName("fontFamily");
  var englishName2 = i.getEnglishName("fontSubfamily");
  var te = englishName + " " + englishName2;
  var J = i.getEnglishName("postScriptName");
  if (!J) {
    J = englishName.replace(/\s/g, "") + "-" + englishName2;
  }
  var ce = {};
  for (var Ue in i.names) ce[Ue] = i.names[Ue];
  if (!ce.uniqueID) {
    ce.uniqueID = { en: i.getEnglishName("manufacturer") + ":" + te };
  }
  if (!ce.postScriptName) {
    ce.postScriptName = { en: J };
  }
  if (!ce.preferredFamily) {
    ce.preferredFamily = i.names.fontFamily;
  }
  if (!ce.preferredSubfamily) {
    ce.preferredSubfamily = i.names.fontSubfamily;
  }
  var me = [];
  var Ye = nameTable.make(ce, me);
  var Ct = me.length > 0 ? ltagTable.make(me) : void 0;
  var q = postTable.make();
  var pe = cffTable.make(i.glyphs, {
    version: i.getEnglishName("version"),
    fullName: te,
    familyName: englishName,
    weightName: englishName2,
    postScriptName: J,
    unitsPerEm: i.unitsPerEm,
    fontBBox: [0, C.yMin, C.ascender, C.advanceWidthMax],
  });
  var De = i.metas && Object.keys(i.metas).length > 0 ? metaTable.make(i.metas) : void 0;
  var Oe = [W, T, k, S, Ye, z, q, pe, V];
  if (Ct) {
    Oe.push(Ct);
  }
  if (i.tables.gsub) {
    Oe.push(gsubTable.make(i.tables.gsub));
  }
  if (De) {
    Oe.push(De);
  }
  for (
    var Ae = makeSfntTable(Oe), wr = Ae.encode(), pr = computeCheckSum(wr), fields = Ae.fields, Ws = false, Bo = 0;
    Bo < fields.length;
    Bo += 1
  )
    if (fields[Bo].name === "head table") {
      fields[Bo].value.checkSumAdjustment = 2981146554 - pr;
      Ws = true;
      break;
    }
  if (!Ws) throw new Error("Could not find head table with checkSum to adjust.");
  return Ae;
}
__name(fontToSfntTable, "fontToSfntTable");
