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
  var xmlHttpRequest = new XMLHttpRequest();
  xmlHttpRequest.open("get", i, true);
  xmlHttpRequest.responseType = "arraybuffer";
  xmlHttpRequest.onload = function () {
    return xmlHttpRequest.response
      ? e(null, xmlHttpRequest.response)
      : e("Font could not be loaded: " + xmlHttpRequest.statusText);
  };
  xmlHttpRequest.onerror = function () {
    e("Font could not be loaded");
  };
  xmlHttpRequest.send();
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
    var uint8Array = new Uint8Array(i.buffer, e.offset + 2, e.compressedLength - 2);
    var uint8Array2 = new Uint8Array(e.length);
    tinyInflate(uint8Array, uint8Array2);
    if (uint8Array2.byteLength !== e.length)
      throw new Error("Decompression error: " + e.tag + " decompressed length doesn't match recorded length");
    var dataView = new DataView(uint8Array2.buffer, 0);
    return { data: dataView, offset: 0 };
  } else return { data: i, offset: e.offset };
}
__name(uncompressTable, "uncompressTable");
function parseBuffer(i, e) {
  e = e ?? {};
  var t;
  var r;
  var font = new Font({ empty: true });
  var dataView = new DataView(i, 0);
  var o;
  var d = [];
  var tag = opentypeParse.getTag(dataView, 0);
  if (tag === "\0\0\0" || tag === "true" || tag === "typ1") {
    font.outlinesFormat = "truetype";
    o = opentypeParse.getUShort(dataView, 4);
    d = parseOpenTypeTableEntries(dataView, o);
  } else if (tag === "OTTO") {
    font.outlinesFormat = "cff";
    o = opentypeParse.getUShort(dataView, 4);
    d = parseOpenTypeTableEntries(dataView, o);
  } else if (tag === "wOFF") {
    var tag2 = opentypeParse.getTag(dataView, 4);
    if (tag2 === "\0\0\0") font.outlinesFormat = "truetype";
    else if (tag2 === "OTTO") font.outlinesFormat = "cff";
    else throw new Error("Unsupported OpenType flavor " + tag);
    o = opentypeParse.getUShort(dataView, 12);
    d = parseWOFFTableEntries(dataView, o);
  } else throw new Error("Unsupported OpenType signature " + tag);
  for (var l, b, _, u, p, m, v, w, I, C, W, T, k = 0; k < o; k += 1) {
    var S = d[k];
    var V = void 0;
    switch (S.tag) {
      case "cmap":
        V = uncompressTable(dataView, S);
        font.tables.cmap = cmap.parse(V.data, V.offset);
        font.encoding = new CmapEncoding(font.tables.cmap);
        break;
      case "cvt ":
        V = uncompressTable(dataView, S);
        T = new opentypeParse.Parser(V.data, V.offset);
        font.tables.cvt = T.parseShortList(S.length / 2);
        break;
      case "fvar":
        b = S;
        break;
      case "fpgm":
        V = uncompressTable(dataView, S);
        T = new opentypeParse.Parser(V.data, V.offset);
        font.tables.fpgm = T.parseByteList(S.length);
        break;
      case "head":
        V = uncompressTable(dataView, S);
        font.tables.head = ___tr.parse(V.data, V.offset);
        font.unitsPerEm = font.tables.head.unitsPerEm;
        t = font.tables.head.indexToLocFormat;
        break;
      case "hhea":
        V = uncompressTable(dataView, S);
        font.tables.hhea = hheaTable.parse(V.data, V.offset);
        font.ascender = font.tables.hhea.ascender;
        font.descender = font.tables.hhea.descender;
        font.numberOfHMetrics = font.tables.hhea.numberOfHMetrics;
        break;
      case "hmtx":
        v = S;
        break;
      case "ltag":
        V = uncompressTable(dataView, S);
        r = ltagTable.parse(V.data, V.offset);
        break;
      case "maxp":
        V = uncompressTable(dataView, S);
        font.tables.maxp = maxp.parse(V.data, V.offset);
        font.numGlyphs = font.tables.maxp.numGlyphs;
        break;
      case "name":
        C = S;
        break;
      case "OS/2":
        V = uncompressTable(dataView, S);
        font.tables.os2 = os2Table.parse(V.data, V.offset);
        break;
      case "post":
        V = uncompressTable(dataView, S);
        font.tables.post = postTable.parse(V.data, V.offset);
        font.glyphNames = new GlyphNames(font.tables.post);
        break;
      case "prep":
        V = uncompressTable(dataView, S);
        T = new opentypeParse.Parser(V.data, V.offset);
        font.tables.prep = T.parseByteList(S.length);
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
        W = S;
        break;
    }
  }
  var z = uncompressTable(dataView, C);
  font.tables.name = nameTable.parse(z.data, z.offset, r);
  font.names = font.tables.name;
  if (_ && I) {
    var X = t === 0;
    var Y = uncompressTable(dataView, I);
    var te = locaTable.parse(Y.data, Y.offset, font.numGlyphs, X);
    var J = uncompressTable(dataView, _);
    font.glyphs = glyf.parse(J.data, J.offset, te, font, e);
  } else if (l) {
    var ce = uncompressTable(dataView, l);
    cffTable.parse(ce.data, ce.offset, font, e);
  } else throw new Error("Font doesn't contain TrueType or CFF outlines.");
  var Ue = uncompressTable(dataView, v);
  hmtxTable.parse(font, Ue.data, Ue.offset, font.numberOfHMetrics, font.numGlyphs, font.glyphs, e);
  addGlyphNames(font, e);
  if (w) {
    var me = uncompressTable(dataView, w);
    font.kerningPairs = kernTable.parse(me.data, me.offset);
  } else font.kerningPairs = {};
  if (u) {
    var Ye = uncompressTable(dataView, u);
    font.tables.gdef = gdefTable.parse(Ye.data, Ye.offset);
  }
  if (p) {
    var Ct = uncompressTable(dataView, p);
    font.tables.gpos = gposTable.parse(Ct.data, Ct.offset);
    font.position.init();
  }
  if (m) {
    var q = uncompressTable(dataView, m);
    font.tables.gsub = gsubTable.parse(q.data, q.offset);
  }
  if (b) {
    var pe = uncompressTable(dataView, b);
    font.tables.fvar = fvarTable.parse(pe.data, pe.offset, font.names);
  }
  if (W) {
    var De = uncompressTable(dataView, W);
    font.tables.meta = metaTable.parse(De.data, De.offset);
    font.metas = font.tables.meta;
  }
  return font;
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
      } catch (error) {
        if (e) return e(error, null);
        o(error);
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
