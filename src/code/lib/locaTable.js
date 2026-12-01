var locaTable = { parse: parseLocaTable };
function loadFromFile(i, e) {
  var t = requireFs();
  t.readFile(i, function (r, a) {
    if (r) return e(r.message);
    e(null, nodeBufferToArrayBuffer(a));
  });
}
__name(loadFromFile, "loadFromFile");
function loadFromUrl(i, e) {
  var t = new XMLHttpRequest();
  t.open("get", i, true);
  t.responseType = "arraybuffer";
  t.onload = function () {
    return t.response ? e(null, t.response) : e("Font could not be loaded: " + t.statusText);
  };
  t.onerror = function () {
    e("Font could not be loaded");
  };
  t.send();
}
__name(loadFromUrl, "loadFromUrl");
function parseOpenTypeTableEntries(i, e) {
  for (var t = [], r = 12, a = 0; a < e; a += 1) {
    var s = opentypeParse.getTag(i, r);
    var o = opentypeParse.getULong(i, r + 4);
    var d = opentypeParse.getULong(i, r + 8);
    var c = opentypeParse.getULong(i, r + 12);
    t.push({ tag: s, checksum: o, offset: d, length: c, compression: false });
    r += 16;
  }
  return t;
}
__name(parseOpenTypeTableEntries, "parseOpenTypeTableEntries");
function parseWOFFTableEntries(i, e) {
  for (var t = [], r = 44, a = 0; a < e; a += 1) {
    var s = opentypeParse.getTag(i, r);
    var o = opentypeParse.getULong(i, r + 4);
    var d = opentypeParse.getULong(i, r + 8);
    var c = opentypeParse.getULong(i, r + 12);
    var f = void 0;
    if (d < c) {
      f = "WOFF";
    } else {
      f = false;
    }
    t.push({ tag: s, offset: o, compression: f, compressedLength: d, length: c });
    r += 20;
  }
  return t;
}
__name(parseWOFFTableEntries, "parseWOFFTableEntries");
function uncompressTable(i, e) {
  if (e.compression === "WOFF") {
    var t = new Uint8Array(i.buffer, e.offset + 2, e.compressedLength - 2);
    var r = new Uint8Array(e.length);
    tinyInflate(t, r);
    if (r.byteLength !== e.length)
      throw new Error("Decompression error: " + e.tag + " decompressed length doesn't match recorded length");
    var a = new DataView(r.buffer, 0);
    return { data: a, offset: 0 };
  } else return { data: i, offset: e.offset };
}
__name(uncompressTable, "uncompressTable");
function parseBuffer(i, e) {
  e = e ?? {};
  var t;
  var r;
  var a = new Font({ empty: true });
  var s = new DataView(i, 0);
  var o;
  var d = [];
  var c = opentypeParse.getTag(s, 0);
  if (c === "\0\0\0" || c === "true" || c === "typ1") {
    a.outlinesFormat = "truetype";
    o = opentypeParse.getUShort(s, 4);
    d = parseOpenTypeTableEntries(s, o);
  } else if (c === "OTTO") {
    a.outlinesFormat = "cff";
    o = opentypeParse.getUShort(s, 4);
    d = parseOpenTypeTableEntries(s, o);
  } else if (c === "wOFF") {
    var f = opentypeParse.getTag(s, 4);
    if (f === "\0\0\0") a.outlinesFormat = "truetype";
    else if (f === "OTTO") a.outlinesFormat = "cff";
    else throw new Error("Unsupported OpenType flavor " + c);
    o = opentypeParse.getUShort(s, 12);
    d = parseWOFFTableEntries(s, o);
  } else throw new Error("Unsupported OpenType signature " + c);
  for (var l, b, _, u, p, m, v, w, I, C, E, R, k = 0; k < o; k += 1) {
    var S = d[k];
    var G = void 0;
    switch (S.tag) {
      case "cmap":
        G = uncompressTable(s, S);
        a.tables.cmap = cmap.parse(G.data, G.offset);
        a.encoding = new CmapEncoding(a.tables.cmap);
        break;
      case "cvt ":
        G = uncompressTable(s, S);
        R = new opentypeParse.Parser(G.data, G.offset);
        a.tables.cvt = R.parseShortList(S.length / 2);
        break;
      case "fvar":
        b = S;
        break;
      case "fpgm":
        G = uncompressTable(s, S);
        R = new opentypeParse.Parser(G.data, G.offset);
        a.tables.fpgm = R.parseByteList(S.length);
        break;
      case "head":
        G = uncompressTable(s, S);
        a.tables.head = ___tr.parse(G.data, G.offset);
        a.unitsPerEm = a.tables.head.unitsPerEm;
        t = a.tables.head.indexToLocFormat;
        break;
      case "hhea":
        G = uncompressTable(s, S);
        a.tables.hhea = hheaTable.parse(G.data, G.offset);
        a.ascender = a.tables.hhea.ascender;
        a.descender = a.tables.hhea.descender;
        a.numberOfHMetrics = a.tables.hhea.numberOfHMetrics;
        break;
      case "hmtx":
        v = S;
        break;
      case "ltag":
        G = uncompressTable(s, S);
        r = ltagTable.parse(G.data, G.offset);
        break;
      case "maxp":
        G = uncompressTable(s, S);
        a.tables.maxp = maxp.parse(G.data, G.offset);
        a.numGlyphs = a.tables.maxp.numGlyphs;
        break;
      case "name":
        C = S;
        break;
      case "OS/2":
        G = uncompressTable(s, S);
        a.tables.os2 = os2Table.parse(G.data, G.offset);
        break;
      case "post":
        G = uncompressTable(s, S);
        a.tables.post = postTable.parse(G.data, G.offset);
        a.glyphNames = new GlyphNames(a.tables.post);
        break;
      case "prep":
        G = uncompressTable(s, S);
        R = new opentypeParse.Parser(G.data, G.offset);
        a.tables.prep = R.parseByteList(S.length);
        break;
      case "glyf":
        _ = S;
        break;
      case "loca":
        I = S;
        break;
      case "CFF ":
        l = S;
        break;
      case "kern":
        w = S;
        break;
      case "GDEF":
        u = S;
        break;
      case "GPOS":
        p = S;
        break;
      case "GSUB":
        m = S;
        break;
      case "meta":
        E = S;
        break;
    }
  }
  var z = uncompressTable(s, C);
  a.tables.name = nameTable.parse(z.data, z.offset, r);
  a.names = a.tables.name;
  if (_ && I) {
    var Y = t === 0;
    var X = uncompressTable(s, I);
    var ee = locaTable.parse(X.data, X.offset, a.numGlyphs, Y);
    var te = uncompressTable(s, _);
    a.glyphs = glyf.parse(te.data, te.offset, ee, a, e);
  } else if (l) {
    var oe = uncompressTable(s, l);
    cffTable.parse(oe.data, oe.offset, a, e);
  } else throw new Error("Font doesn't contain TrueType or CFF outlines.");
  var He = uncompressTable(s, v);
  hmtxTable.parse(a, He.data, He.offset, a.numberOfHMetrics, a.numGlyphs, a.glyphs, e);
  addGlyphNames(a, e);
  if (w) {
    var le = uncompressTable(s, w);
    a.kerningPairs = kernTable.parse(le.data, le.offset);
  } else a.kerningPairs = {};
  if (u) {
    var Qe = uncompressTable(s, u);
    a.tables.gdef = gdefTable.parse(Qe.data, Qe.offset);
  }
  if (p) {
    var wt = uncompressTable(s, p);
    a.tables.gpos = gposTable.parse(wt.data, wt.offset);
    a.position.init();
  }
  if (m) {
    var q = uncompressTable(s, m);
    a.tables.gsub = gsubTable.parse(q.data, q.offset);
  }
  if (b) {
    var _e = uncompressTable(s, b);
    a.tables.fvar = fvarTable.parse(_e.data, _e.offset, a.names);
  }
  if (E) {
    var Se = uncompressTable(s, E);
    a.tables.meta = metaTable.parse(Se.data, Se.offset);
    a.metas = a.tables.meta;
  }
  return a;
}
__name(parseBuffer, "parseBuffer");
function load(i, e, t) {
  t = t ?? {};
  var r = typeof window > "u";
  var a = r && !t.isUrl ? loadFromFile : loadFromUrl;
  return new Promise(function (s, o) {
    a(i, function (d, c) {
      if (d) {
        if (e) return e(d);
        o(d);
      }
      var f;
      try {
        f = parseBuffer(c, t);
      } catch (l) {
        if (e) return e(l, null);
        o(l);
      }
      if (e) return e(null, f);
      s(f);
    });
  });
}
__name(load, "load");
function loadSync(i, e) {
  var t = requireFs();
  var r = t.readFileSync(i);
  return parseBuffer(nodeBufferToArrayBuffer(r), e);
}
__name(loadSync, "loadSync");
