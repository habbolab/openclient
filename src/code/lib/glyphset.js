var glyphset = {
  GlyphSet: GlyphSet,
  glyphLoader: glyphLoader,
  ttfGlyphLoader: ttfGlyphLoader,
  cffGlyphLoader: cffGlyphLoader,
};
function deepArrayEquals(i, e) {
  if (i === e) return true;
  if (Array.isArray(i) && Array.isArray(e)) {
    if (i.length !== e.length) return false;
    for (var t = 0; t < i.length; t += 1) if (!deepArrayEquals(i[t], e[t])) return false;
    return true;
  } else return false;
}
__name(deepArrayEquals, "equals");
function calcCFFSubroutineBias(i) {
  var e;
  if (i.length < 1240) {
    e = 107;
  } else {
    if (i.length < 33900) {
      e = 1131;
    } else {
      e = 32768;
    }
  }
  return e;
}
__name(calcCFFSubroutineBias, "calcCFFSubroutineBias");
function parseCFFIndex(i, e, t) {
  var r = [];
  var a = [];
  var card16 = opentypeParse.getCard16(i, e);
  var o;
  var d;
  if (card16 !== 0) {
    var byte = opentypeParse.getByte(i, e + 2);
    o = e + (card16 + 1) * byte + 2;
    for (var f = e + 3, l = 0; l < card16 + 1; l += 1) {
      r.push(opentypeParse.getOffset(i, f, byte));
      f += byte;
    }
    d = o + r[card16];
  } else d = e + 2;
  for (var b = 0; b < r.length - 1; b += 1) {
    var _ = opentypeParse.getBytes(i, o + r[b], o + r[b + 1]);
    if (t) {
      _ = t(_);
    }
    a.push(_);
  }
  return { objects: a, startOffset: e, endOffset: d };
}
__name(parseCFFIndex, "parseCFFIndex");
function parseCFFIndexLowMemory(i, e) {
  var t = [];
  var card16 = opentypeParse.getCard16(i, e);
  var a;
  var s;
  if (card16 !== 0) {
    var byte = opentypeParse.getByte(i, e + 2);
    a = e + (card16 + 1) * byte + 2;
    for (var d = e + 3, c = 0; c < card16 + 1; c += 1) {
      t.push(opentypeParse.getOffset(i, d, byte));
      d += byte;
    }
    s = a + t[card16];
  } else s = e + 2;
  return { offsets: t, startOffset: e, endOffset: s };
}
__name(parseCFFIndexLowMemory, "parseCFFIndexLowMemory");
function getCffIndexObject(i, e, t, r, a) {
  var card16 = opentypeParse.getCard16(t, r);
  var o = 0;
  if (card16 !== 0) {
    var byte = opentypeParse.getByte(t, r + 2);
    o = r + (card16 + 1) * byte + 2;
  }
  var c = opentypeParse.getBytes(t, o + e[i], o + e[i + 1]);
  if (a) {
    c = a(c);
  }
  return c;
}
__name(getCffIndexObject, "getCffIndexObject");
function parseFloatOperand(i) {
  for (var e = "", t = 15, r = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "E", "E-", null, "-"]; ;) {
    var a = i.parseByte();
    var s = a >> 4;
    var o = a & 15;
    if (s === t || ((e += r[s]), o === t)) break;
    e += r[o];
  }
  return parseFloat(e);
}
__name(parseFloatOperand, "parseFloatOperand");
function parseOperand(i, e) {
  var t;
  var r;
  var a;
  var s;
  if (e === 28) {
    t = i.parseByte();
    r = i.parseByte();
    return (t << 8) | r;
  }
  if (e === 29) {
    t = i.parseByte();
    r = i.parseByte();
    a = i.parseByte();
    s = i.parseByte();
    return (t << 24) | (r << 16) | (a << 8) | s;
  }
  if (e === 30) return parseFloatOperand(i);
  if (e >= 32 && e <= 246) return e - 139;
  if (e >= 247 && e <= 250) {
    t = i.parseByte();
    return (e - 247) * 256 + t + 108;
  }
  if (e >= 251 && e <= 254) {
    t = i.parseByte();
    return -(e - 251) * 256 - t - 108;
  }
  throw new Error("Invalid b0 " + e);
}
__name(parseOperand, "parseOperand");
function entriesToObject(i) {
  for (var e = {}, t = 0; t < i.length; t += 1) {
    var r = i[t][0];
    var a = i[t][1];
    var s = void 0;
    if (a.length === 1) {
      s = a[0];
    } else {
      s = a;
    }
    if (e.hasOwnProperty(r) && !isNaN(e[r])) throw new Error("Object " + e + " already has key " + r);
    e[r] = s;
  }
  return e;
}
__name(entriesToObject, "entriesToObject");
function parseCFFDict(i, e, t) {
  e = e !== void 0 ? e : 0;
  var r = new opentypeParse.Parser(i, e);
  var a = [];
  var s = [];
  for (t = t !== void 0 ? t : i.length; r.relativeOffset < t;) {
    var o = r.parseByte();
    if (o <= 21) {
      if (o === 12) {
        o = 1200 + r.parseByte();
      }
      a.push([o, s]);
      s = [];
    } else {
      s.push(parseOperand(r, o));
    }
  }
  return entriesToObject(a);
}
__name(parseCFFDict, "parseCFFDict");
function getCFFString(i, e) {
  if (e <= 390) {
    e = cffStandardStrings[e];
  } else {
    e = i[e - 391];
  }
  return e;
}
__name(getCFFString, "getCFFString");
function interpretDict(i, e, t) {
  for (var r = {}, a, s = 0; s < e.length; s += 1) {
    var o = e[s];
    if (Array.isArray(o.type)) {
      var d = [];
      d.length = o.type.length;
      for (var c = 0; c < o.type.length; c++) {
        a = i[o.op] !== void 0 ? i[o.op][c] : void 0;
        if (a === void 0) {
          a = o.value !== void 0 && o.value[c] !== void 0 ? o.value[c] : null;
        }
        if (o.type[c] === "SID") {
          a = getCFFString(t, a);
        }
        d[c] = a;
      }
      r[o.name] = d;
    } else {
      a = i[o.op];
      if (a === void 0) {
        a = o.value !== void 0 ? o.value : null;
      }
      if (o.type === "SID") {
        a = getCFFString(t, a);
      }
      r[o.name] = a;
    }
  }
  return r;
}
__name(interpretDict, "interpretDict");
function parseCFFHeader(i, e) {
  var t = {};
  t.formatMajor = opentypeParse.getCard8(i, e);
  t.formatMinor = opentypeParse.getCard8(i, e + 1);
  t.size = opentypeParse.getCard8(i, e + 2);
  t.offsetSize = opentypeParse.getCard8(i, e + 3);
  t.startOffset = e;
  t.endOffset = e + 4;
  return t;
}
__name(parseCFFHeader, "parseCFFHeader");
