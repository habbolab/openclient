var topDictMeta = [
  { name: "version", op: 0, type: "SID" },
  { name: "notice", op: 1, type: "SID" },
  { name: "copyright", op: 1200, type: "SID" },
  { name: "fullName", op: 2, type: "SID" },
  { name: "familyName", op: 3, type: "SID" },
  { name: "weight", op: 4, type: "SID" },
  { name: "isFixedPitch", op: 1201, type: "number", value: 0 },
  { name: "italicAngle", op: 1202, type: "number", value: 0 },
  { name: "underlinePosition", op: 1203, type: "number", value: -100 },
  { name: "underlineThickness", op: 1204, type: "number", value: 50 },
  { name: "paintType", op: 1205, type: "number", value: 0 },
  { name: "charstringType", op: 1206, type: "number", value: 2 },
  {
    name: "fontMatrix",
    op: 1207,
    type: ["real", "real", "real", "real", "real", "real"],
    value: [0.001, 0, 0, 0.001, 0, 0],
  },
  { name: "uniqueId", op: 13, type: "number" },
  { name: "fontBBox", op: 5, type: ["number", "number", "number", "number"], value: [0, 0, 0, 0] },
  { name: "strokeWidth", op: 1208, type: "number", value: 0 },
  { name: "xuid", op: 14, type: [], value: null },
  { name: "charset", op: 15, type: "offset", value: 0 },
  { name: "encoding", op: 16, type: "offset", value: 0 },
  { name: "charStrings", op: 17, type: "offset", value: 0 },
  { name: "private", op: 18, type: ["number", "offset"], value: [0, 0] },
  { name: "ros", op: 1230, type: ["SID", "SID", "number"] },
  { name: "cidFontVersion", op: 1231, type: "number", value: 0 },
  { name: "cidFontRevision", op: 1232, type: "number", value: 0 },
  { name: "cidFontType", op: 1233, type: "number", value: 0 },
  { name: "cidCount", op: 1234, type: "number", value: 8720 },
  { name: "uidBase", op: 1235, type: "number" },
  { name: "fdArray", op: 1236, type: "offset" },
  { name: "fdSelect", op: 1237, type: "offset" },
  { name: "fontName", op: 1238, type: "SID" },
];
var privateDictMeta = [
  { name: "subrs", op: 19, type: "offset", value: 0 },
  { name: "defaultWidthX", op: 20, type: "number", value: 0 },
  { name: "nominalWidthX", op: 21, type: "number", value: 0 },
];
function parseCFFTopDict(i, e) {
  var t = parseCFFDict(i, 0, i.byteLength);
  return interpretDict(t, topDictMeta, e);
}
__name(parseCFFTopDict, "parseCFFTopDict");
function parseCFFPrivateDict(i, e, t, r) {
  var a = parseCFFDict(i, e, t);
  return interpretDict(a, privateDictMeta, r);
}
__name(parseCFFPrivateDict, "parseCFFPrivateDict");
function gatherCFFTopDicts(i, e, t, r) {
  for (var a = [], s = 0; s < t.length; s += 1) {
    var o = new DataView(new Uint8Array(t[s]).buffer);
    var d = parseCFFTopDict(o, r);
    d._subrs = [];
    d._subrsBias = 0;
    d._defaultWidthX = 0;
    d._nominalWidthX = 0;
    var c = d.private[0];
    var f = d.private[1];
    if (c !== 0 && f !== 0) {
      var l = parseCFFPrivateDict(i, f + e, c, r);
      d._defaultWidthX = l.defaultWidthX;
      d._nominalWidthX = l.nominalWidthX;
      if (l.subrs !== 0) {
        var b = f + l.subrs;
        var _ = parseCFFIndex(i, b + e);
        d._subrs = _.objects;
        d._subrsBias = calcCFFSubroutineBias(d._subrs);
      }
      d._privateDict = l;
    }
    a.push(d);
  }
  return a;
}
__name(gatherCFFTopDicts, "gatherCFFTopDicts");
function parseCFFCharset(i, e, t, r) {
  var a;
  var s;
  var o = new opentypeParse.Parser(i, e);
  t -= 1;
  var d = [".notdef"];
  var c = o.parseCard8();
  if (c === 0)
    for (var f = 0; f < t; f += 1) {
      a = o.parseSID();
      d.push(getCFFString(r, a));
    }
  else if (c === 1)
    for (; d.length <= t;) {
      a = o.parseSID();
      s = o.parseCard8();
      for (var l = 0; l <= s; l += 1) {
        d.push(getCFFString(r, a));
        a += 1;
      }
    }
  else if (c === 2)
    for (; d.length <= t;) {
      a = o.parseSID();
      s = o.parseCard16();
      for (var b = 0; b <= s; b += 1) {
        d.push(getCFFString(r, a));
        a += 1;
      }
    }
  else throw new Error("Unknown charset format " + c);
  return d;
}
__name(parseCFFCharset, "parseCFFCharset");
function parseCFFEncoding(i, e, t) {
  var r;
  var a = {};
  var s = new opentypeParse.Parser(i, e);
  var o = s.parseCard8();
  if (o === 0)
    for (var d = s.parseCard8(), c = 0; c < d; c += 1) {
      r = s.parseCard8();
      a[r] = c;
    }
  else if (o === 1) {
    var f = s.parseCard8();
    r = 1;
    for (var l = 0; l < f; l += 1)
      for (var b = s.parseCard8(), _ = s.parseCard8(), u = b; u <= b + _; u += 1) {
        a[u] = r;
        r += 1;
      }
  } else throw new Error("Unknown encoding format " + o);
  return new CffEncoding(a, t);
}
__name(parseCFFEncoding, "parseCFFEncoding");
function parseCFFCharstring(i, e, t) {
  var r;
  var a;
  var s;
  var o;
  var path = new Path();
  var c = [];
  var f = 0;
  var l = false;
  var b = false;
  var _ = 0;
  var u = 0;
  var p;
  var m;
  var v;
  var w;
  if (i.isCIDFont) {
    var I = i.tables.cff.topDict._fdSelect[e.index];
    var C = i.tables.cff.topDict._fdArray[I];
    p = C._subrs;
    m = C._subrsBias;
    v = C._defaultWidthX;
    w = C._nominalWidthX;
  } else {
    p = i.tables.cff.topDict._subrs;
    m = i.tables.cff.topDict._subrsBias;
    v = i.tables.cff.topDict._defaultWidthX;
    w = i.tables.cff.topDict._nominalWidthX;
  }
  var W = v;
  function T(V, z) {
    if (b) {
      path.closePath();
    }
    path.moveTo(V, z);
    b = true;
  }
  __name(T, "newContour");
  function k() {
    var V;
    V = c.length % 2 !== 0;
    if (V && !l) {
      W = c.shift() + w;
    }
    f += c.length >> 1;
    c.length = 0;
    l = true;
  }
  __name(k, "parseStems");
  function S(V) {
    for (var z, X, Y, te, J, ce, Ue, me, Ye, Ct, q, pe, De = 0; De < V.length;) {
      var Oe = V[De];
      switch (((De += 1), Oe)) {
        case 1:
          k();
          break;
        case 3:
          k();
          break;
        case 4:
          if (c.length > 1 && !l) {
            W = c.shift() + w;
            l = true;
          }
          u += c.pop();
          T(_, u);
          break;
        case 5:
          for (; c.length > 0;) {
            _ += c.shift();
            u += c.shift();
            path.lineTo(_, u);
          }
          break;
        case 6:
          for (; c.length > 0 && ((_ += c.shift()), path.lineTo(_, u), c.length !== 0);) {
            u += c.shift();
            path.lineTo(_, u);
          }
          break;
        case 7:
          for (; c.length > 0 && ((u += c.shift()), path.lineTo(_, u), c.length !== 0);) {
            _ += c.shift();
            path.lineTo(_, u);
          }
          break;
        case 8:
          for (; c.length > 0;) {
            r = _ + c.shift();
            a = u + c.shift();
            s = r + c.shift();
            o = a + c.shift();
            _ = s + c.shift();
            u = o + c.shift();
            path.curveTo(r, a, s, o, _, u);
          }
          break;
        case 10:
          J = c.pop() + m;
          ce = p[J];
          if (ce) {
            S(ce);
          }
          break;
        case 11:
          return;
        case 12:
          switch (((Oe = V[De]), (De += 1), Oe)) {
            case 35:
              r = _ + c.shift();
              a = u + c.shift();
              s = r + c.shift();
              o = a + c.shift();
              Ue = s + c.shift();
              me = o + c.shift();
              Ye = Ue + c.shift();
              Ct = me + c.shift();
              q = Ye + c.shift();
              pe = Ct + c.shift();
              _ = q + c.shift();
              u = pe + c.shift();
              c.shift();
              path.curveTo(r, a, s, o, Ue, me);
              path.curveTo(Ye, Ct, q, pe, _, u);
              break;
            case 34:
              r = _ + c.shift();
              a = u;
              s = r + c.shift();
              o = a + c.shift();
              Ue = s + c.shift();
              me = o;
              Ye = Ue + c.shift();
              Ct = o;
              q = Ye + c.shift();
              pe = u;
              _ = q + c.shift();
              path.curveTo(r, a, s, o, Ue, me);
              path.curveTo(Ye, Ct, q, pe, _, u);
              break;
            case 36:
              r = _ + c.shift();
              a = u + c.shift();
              s = r + c.shift();
              o = a + c.shift();
              Ue = s + c.shift();
              me = o;
              Ye = Ue + c.shift();
              Ct = o;
              q = Ye + c.shift();
              pe = Ct + c.shift();
              _ = q + c.shift();
              path.curveTo(r, a, s, o, Ue, me);
              path.curveTo(Ye, Ct, q, pe, _, u);
              break;
            case 37:
              r = _ + c.shift();
              a = u + c.shift();
              s = r + c.shift();
              o = a + c.shift();
              Ue = s + c.shift();
              me = o + c.shift();
              Ye = Ue + c.shift();
              Ct = me + c.shift();
              q = Ye + c.shift();
              pe = Ct + c.shift();
              if (Math.abs(q - _) > Math.abs(pe - u)) {
                _ = q + c.shift();
              } else {
                u = pe + c.shift();
              }
              path.curveTo(r, a, s, o, Ue, me);
              path.curveTo(Ye, Ct, q, pe, _, u);
              break;
            default:
              c.length = 0;
          }
          break;
        case 14:
          if (c.length > 0 && !l) {
            W = c.shift() + w;
            l = true;
          }
          if (b) {
            path.closePath();
            b = false;
          }
          break;
        case 18:
          k();
          break;
        case 19:
        case 20:
          k();
          De += (f + 7) >> 3;
          break;
        case 21:
          if (c.length > 2 && !l) {
            W = c.shift() + w;
            l = true;
          }
          u += c.pop();
          _ += c.pop();
          T(_, u);
          break;
        case 22:
          if (c.length > 1 && !l) {
            W = c.shift() + w;
            l = true;
          }
          _ += c.pop();
          T(_, u);
          break;
        case 23:
          k();
          break;
        case 24:
          for (; c.length > 2;) {
            r = _ + c.shift();
            a = u + c.shift();
            s = r + c.shift();
            o = a + c.shift();
            _ = s + c.shift();
            u = o + c.shift();
            path.curveTo(r, a, s, o, _, u);
          }
          _ += c.shift();
          u += c.shift();
          path.lineTo(_, u);
          break;
        case 25:
          for (; c.length > 6;) {
            _ += c.shift();
            u += c.shift();
            path.lineTo(_, u);
          }
          r = _ + c.shift();
          a = u + c.shift();
          s = r + c.shift();
          o = a + c.shift();
          _ = s + c.shift();
          u = o + c.shift();
          path.curveTo(r, a, s, o, _, u);
          break;
        case 26:
          for (c.length % 2 && (_ += c.shift()); c.length > 0;) {
            r = _;
            a = u + c.shift();
            s = r + c.shift();
            o = a + c.shift();
            _ = s;
            u = o + c.shift();
            path.curveTo(r, a, s, o, _, u);
          }
          break;
        case 27:
          for (c.length % 2 && (u += c.shift()); c.length > 0;) {
            r = _ + c.shift();
            a = u;
            s = r + c.shift();
            o = a + c.shift();
            _ = s + c.shift();
            u = o;
            path.curveTo(r, a, s, o, _, u);
          }
          break;
        case 28:
          z = V[De];
          X = V[De + 1];
          c.push(((z << 24) | (X << 16)) >> 16);
          De += 2;
          break;
        case 29:
          J = c.pop() + i.gsubrsBias;
          ce = i.gsubrs[J];
          if (ce) {
            S(ce);
          }
          break;
        case 30:
          for (
            ;
            c.length > 0 &&
            ((r = _),
            (a = u + c.shift()),
            (s = r + c.shift()),
            (o = a + c.shift()),
            (_ = s + c.shift()),
            (u = o + (c.length === 1 ? c.shift() : 0)),
            path.curveTo(r, a, s, o, _, u),
            c.length !== 0);
          ) {
            r = _ + c.shift();
            a = u;
            s = r + c.shift();
            o = a + c.shift();
            u = o + c.shift();
            _ = s + (c.length === 1 ? c.shift() : 0);
            path.curveTo(r, a, s, o, _, u);
          }
          break;
        case 31:
          for (
            ;
            c.length > 0 &&
            ((r = _ + c.shift()),
            (a = u),
            (s = r + c.shift()),
            (o = a + c.shift()),
            (u = o + c.shift()),
            (_ = s + (c.length === 1 ? c.shift() : 0)),
            path.curveTo(r, a, s, o, _, u),
            c.length !== 0);
          ) {
            r = _;
            a = u + c.shift();
            s = r + c.shift();
            o = a + c.shift();
            _ = s + c.shift();
            u = o + (c.length === 1 ? c.shift() : 0);
            path.curveTo(r, a, s, o, _, u);
          }
          break;
        default:
          if (!(Oe < 32)) {
            if (Oe < 247) {
              c.push(Oe - 139);
            } else {
              if (Oe < 251) {
                z = V[De];
                De += 1;
                c.push((Oe - 247) * 256 + z + 108);
              } else {
                if (Oe < 255) {
                  z = V[De];
                  De += 1;
                  c.push(-(Oe - 251) * 256 - z - 108);
                } else {
                  z = V[De];
                  X = V[De + 1];
                  Y = V[De + 2];
                  te = V[De + 3];
                  De += 4;
                  c.push(((z << 24) | (X << 16) | (Y << 8) | te) / 65536);
                }
              }
            }
          }
      }
    }
  }
  __name(S, "parse");
  S(t);
  e.advanceWidth = W;
  return path;
}
__name(parseCFFCharstring, "parseCFFCharstring");
function parseCFFFDSelect(i, e, t, r) {
  var a = [];
  var s;
  var o = new opentypeParse.Parser(i, e);
  var d = o.parseCard8();
  if (d === 0)
    for (var c = 0; c < t; c++) {
      s = o.parseCard8();
      if (s >= r) throw new Error("CFF table CID Font FDSelect has bad FD index value " + s + " (FD count " + r + ")");
      a.push(s);
    }
  else if (d === 3) {
    var f = o.parseCard16();
    var l = o.parseCard16();
    if (l !== 0) throw new Error("CFF Table CID Font FDSelect format 3 range has bad initial GID " + l);
    for (var b, _ = 0; _ < f; _++) {
      s = o.parseCard8();
      b = o.parseCard16();
      if (s >= r) throw new Error("CFF table CID Font FDSelect has bad FD index value " + s + " (FD count " + r + ")");
      if (b > t) throw new Error("CFF Table CID Font FDSelect format 3 range has bad GID " + b);
      for (; l < b; l++) a.push(s);
      l = b;
    }
    if (b !== t) throw new Error("CFF Table CID Font FDSelect format 3 range has bad final GID " + b);
  } else throw new Error("CFF Table CID Font FDSelect table has unsupported format " + d);
  return a;
}
__name(parseCFFFDSelect, "parseCFFFDSelect");
function parseCFFTable(i, e, t, r) {
  t.tables.cff = {};
  var a = parseCFFHeader(i, e);
  var s = parseCFFIndex(i, a.endOffset, opentypeParse.bytesToString);
  var o = parseCFFIndex(i, s.endOffset);
  var d = parseCFFIndex(i, o.endOffset, opentypeParse.bytesToString);
  var c = parseCFFIndex(i, d.endOffset);
  t.gsubrs = c.objects;
  t.gsubrsBias = calcCFFSubroutineBias(t.gsubrs);
  var f = gatherCFFTopDicts(i, e, o.objects, d.objects);
  if (f.length !== 1)
    throw new Error("CFF table has too many fonts in 'FontSet' - count of fonts NameIndex.length = " + f.length);
  var l = f[0];
  t.tables.cff.topDict = l;
  if (l._privateDict) {
    t.defaultWidthX = l._privateDict.defaultWidthX;
    t.nominalWidthX = l._privateDict.nominalWidthX;
  }
  if (l.ros[0] !== void 0 && l.ros[1] !== void 0) {
    t.isCIDFont = true;
  }
  if (t.isCIDFont) {
    var b = l.fdArray;
    var _ = l.fdSelect;
    if (b === 0 || _ === 0)
      throw new Error("Font is marked as a CID font, but FDArray and/or FDSelect information is missing");
    b += e;
    var u = parseCFFIndex(i, b);
    var p = gatherCFFTopDicts(i, e, u.objects, d.objects);
    l._fdArray = p;
    _ += e;
    l._fdSelect = parseCFFFDSelect(i, _, t.numGlyphs, p.length);
  }
  var m = e + l.private[1];
  var v = parseCFFPrivateDict(i, m, l.private[0], d.objects);
  t.defaultWidthX = v.defaultWidthX;
  t.nominalWidthX = v.nominalWidthX;
  if (v.subrs !== 0) {
    var w = m + v.subrs;
    var I = parseCFFIndex(i, w);
    t.subrs = I.objects;
    t.subrsBias = calcCFFSubroutineBias(t.subrs);
  } else {
    t.subrs = [];
    t.subrsBias = 0;
  }
  var C;
  if (r.lowMemory) {
    C = parseCFFIndexLowMemory(i, e + l.charStrings);
    t.nGlyphs = C.offsets.length;
  } else {
    C = parseCFFIndex(i, e + l.charStrings);
    t.nGlyphs = C.objects.length;
  }
  var W = parseCFFCharset(i, e + l.charset, t.nGlyphs, d.objects);
  if (l.encoding === 0) {
    t.cffEncoding = new CffEncoding(cffStandardEncoding, W);
  } else {
    if (l.encoding === 1) {
      t.cffEncoding = new CffEncoding(cffExpertEncoding, W);
    } else {
      t.cffEncoding = parseCFFEncoding(i, e + l.encoding, W);
    }
  }
  t.encoding = t.encoding || t.cffEncoding;
  t.glyphs = new glyphset.GlyphSet(t);
  if (r.lowMemory)
    t._push = function (S) {
      var cffIndexObject = getCffIndexObject(S, C.offsets, i, e + l.charStrings);
      t.glyphs.push(S, glyphset.cffGlyphLoader(t, S, parseCFFCharstring, cffIndexObject));
    };
  else
    for (var T = 0; T < t.nGlyphs; T += 1) {
      var k = C.objects[T];
      t.glyphs.push(T, glyphset.cffGlyphLoader(t, T, parseCFFCharstring, k));
    }
}
__name(parseCFFTable, "parseCFFTable");
function encodeString(i, e) {
  var t;
  var r = cffStandardStrings.indexOf(i);
  if (r >= 0) {
    t = r;
  }
  r = e.indexOf(i);
  if (r >= 0) {
    t = r + cffStandardStrings.length;
  } else {
    t = cffStandardStrings.length + e.length;
    e.push(i);
  }
  return t;
}
__name(encodeString, "encodeString");
function makeHeader() {
  return new table.Record("Header", [
    { name: "major", type: "Card8", value: 1 },
    { name: "minor", type: "Card8", value: 0 },
    { name: "hdrSize", type: "Card8", value: 4 },
    { name: "major", type: "Card8", value: 1 },
  ]);
}
__name(makeHeader, "makeHeader");
function makeNameIndex(i) {
  var e = new table.Record("Name INDEX", [{ name: "names", type: "INDEX", value: [] }]);
  e.names = [];
  for (var t = 0; t < i.length; t += 1) e.names.push({ name: "name_" + t, type: "NAME", value: i[t] });
  return e;
}
__name(makeNameIndex, "makeNameIndex");
function makeDict(i, e, t) {
  for (var r = {}, a = 0; a < i.length; a += 1) {
    var s = i[a];
    var o = e[s.name];
    if (o !== void 0 && !deepArrayEquals(o, s.value)) {
      if (s.type === "SID") {
        o = encodeString(o, t);
      }
      r[s.op] = { name: s.name, type: s.type, value: o };
    }
  }
  return r;
}
__name(makeDict, "makeDict");
function makeTopDict(i, e) {
  var t = new table.Record("Top DICT", [{ name: "dict", type: "DICT", value: {} }]);
  t.dict = makeDict(topDictMeta, i, e);
  return t;
}
__name(makeTopDict, "makeTopDict");
function makeTopDictIndex(value) {
  var e = new table.Record("Top DICT INDEX", [{ name: "topDicts", type: "INDEX", value: [] }]);
  e.topDicts = [{ name: "topDict_0", type: "TABLE", value }];
  return e;
}
__name(makeTopDictIndex, "makeTopDictIndex");
function makeStringIndex(i) {
  var e = new table.Record("String INDEX", [{ name: "strings", type: "INDEX", value: [] }]);
  e.strings = [];
  for (var t = 0; t < i.length; t += 1) e.strings.push({ name: "string_" + t, type: "STRING", value: i[t] });
  return e;
}
__name(makeStringIndex, "makeStringIndex");
function makeGlobalSubrIndex() {
  return new table.Record("Global Subr INDEX", [{ name: "subrs", type: "INDEX", value: [] }]);
}
__name(makeGlobalSubrIndex, "makeGlobalSubrIndex");
function makeCharsets(i, e) {
  for (
    var t = new table.Record("Charsets", [{ name: "format", type: "Card8", value: 0 }]), r = 0;
    r < i.length;
    r += 1
  ) {
    var a = i[r];
    var s = encodeString(a, e);
    t.fields.push({ name: "glyph_" + r, type: "SID", value: s });
  }
  return t;
}
__name(makeCharsets, "makeCharsets");
function glyphToOps(i) {
  var e = [];
  var path = i.path;
  e.push({ name: "width", type: "NUMBER", value: i.advanceWidth });
  for (var r = 0, a = 0, s = 0; s < path.commands.length; s += 1) {
    var o = void 0;
    var d = void 0;
    var c = path.commands[s];
    if (c.type === "Q") {
      var f = 0.3333333333333333;
      var l = 2 / 3;
      c = {
        type: "C",
        x: c.x,
        y: c.y,
        x1: Math.round(f * r + l * c.x1),
        y1: Math.round(f * a + l * c.y1),
        x2: Math.round(f * c.x + l * c.x1),
        y2: Math.round(f * c.y + l * c.y1),
      };
    }
    if (c.type === "M") {
      o = Math.round(c.x - r);
      d = Math.round(c.y - a);
      e.push({ name: "dx", type: "NUMBER", value: o });
      e.push({ name: "dy", type: "NUMBER", value: d });
      e.push({ name: "rmoveto", type: "OP", value: 21 });
      r = Math.round(c.x);
      a = Math.round(c.y);
    } else if (c.type === "L") {
      o = Math.round(c.x - r);
      d = Math.round(c.y - a);
      e.push({ name: "dx", type: "NUMBER", value: o });
      e.push({ name: "dy", type: "NUMBER", value: d });
      e.push({ name: "rlineto", type: "OP", value: 5 });
      r = Math.round(c.x);
      a = Math.round(c.y);
    } else if (c.type === "C") {
      var b = Math.round(c.x1 - r);
      var _ = Math.round(c.y1 - a);
      var u = Math.round(c.x2 - c.x1);
      var p = Math.round(c.y2 - c.y1);
      o = Math.round(c.x - c.x2);
      d = Math.round(c.y - c.y2);
      e.push({ name: "dx1", type: "NUMBER", value: b });
      e.push({ name: "dy1", type: "NUMBER", value: _ });
      e.push({ name: "dx2", type: "NUMBER", value: u });
      e.push({ name: "dy2", type: "NUMBER", value: p });
      e.push({ name: "dx", type: "NUMBER", value: o });
      e.push({ name: "dy", type: "NUMBER", value: d });
      e.push({ name: "rrcurveto", type: "OP", value: 8 });
      r = Math.round(c.x);
      a = Math.round(c.y);
    }
  }
  e.push({ name: "endchar", type: "OP", value: 14 });
  return e;
}
__name(glyphToOps, "glyphToOps");
function makeCharStringsIndex(i) {
  for (
    var e = new table.Record("CharStrings INDEX", [{ name: "charStrings", type: "INDEX", value: [] }]), t = 0;
    t < i.length;
    t += 1
  ) {
    var r = i.get(t);
    var a = glyphToOps(r);
    e.charStrings.push({ name: r.name, type: "CHARSTRING", value: a });
  }
  return e;
}
__name(makeCharStringsIndex, "makeCharStringsIndex");
function makePrivateDict(i, e) {
  var t = new table.Record("Private DICT", [{ name: "dict", type: "DICT", value: {} }]);
  t.dict = makeDict(privateDictMeta, i, e);
  return t;
}
__name(makePrivateDict, "makePrivateDict");
function makeCFFTable(i, e) {
  for (
    var t = new table.Table("CFF ", [
        { name: "header", type: "RECORD" },
        { name: "nameIndex", type: "RECORD" },
        { name: "topDictIndex", type: "RECORD" },
        { name: "stringIndex", type: "RECORD" },
        { name: "globalSubrIndex", type: "RECORD" },
        { name: "charsets", type: "RECORD" },
        { name: "charStringsIndex", type: "RECORD" },
        { name: "privateDict", type: "RECORD" },
      ]),
      r = 1 / e.unitsPerEm,
      a = {
        version: e.version,
        fullName: e.fullName,
        familyName: e.familyName,
        weight: e.weightName,
        fontBBox: e.fontBBox || [0, 0, 0, 0],
        fontMatrix: [r, 0, 0, r, 0, 0],
        charset: 999,
        encoding: 0,
        charStrings: 999,
        private: [0, 999],
      },
      s = {},
      o = [],
      d,
      c = 1;
    c < i.length;
    c += 1
  ) {
    d = i.get(c);
    o.push(d.name);
  }
  var f = [];
  t.header = makeHeader();
  t.nameIndex = makeNameIndex([e.postScriptName]);
  var l = makeTopDict(a, f);
  t.topDictIndex = makeTopDictIndex(l);
  t.globalSubrIndex = makeGlobalSubrIndex();
  t.charsets = makeCharsets(o, f);
  t.charStringsIndex = makeCharStringsIndex(i);
  t.privateDict = makePrivateDict(s, f);
  t.stringIndex = makeStringIndex(f);
  var b =
    t.header.sizeOf() +
    t.nameIndex.sizeOf() +
    t.topDictIndex.sizeOf() +
    t.stringIndex.sizeOf() +
    t.globalSubrIndex.sizeOf();
  a.charset = b;
  a.encoding = 0;
  a.charStrings = a.charset + t.charsets.sizeOf();
  a.private[1] = a.charStrings + t.charStringsIndex.sizeOf();
  l = makeTopDict(a, f);
  t.topDictIndex = makeTopDictIndex(l);
  return t;
}
__name(makeCFFTable, "makeCFFTable");
