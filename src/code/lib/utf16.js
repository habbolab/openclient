var utf16 = "utf-16";
var macScriptEncodings = {
  0: "macintosh",
  1: "x-mac-japanese",
  2: "x-mac-chinesetrad",
  3: "x-mac-korean",
  6: "x-mac-greek",
  7: "x-mac-cyrillic",
  9: "x-mac-devanagai",
  10: "x-mac-gurmukhi",
  11: "x-mac-gujarati",
  12: "x-mac-oriya",
  13: "x-mac-bengali",
  14: "x-mac-tamil",
  15: "x-mac-telugu",
  16: "x-mac-kannada",
  17: "x-mac-malayalam",
  18: "x-mac-sinhalese",
  19: "x-mac-burmese",
  20: "x-mac-khmer",
  21: "x-mac-thai",
  22: "x-mac-lao",
  23: "x-mac-georgian",
  24: "x-mac-armenian",
  25: "x-mac-chinesesimp",
  26: "x-mac-tibetan",
  27: "x-mac-mongolian",
  28: "x-mac-ethiopic",
  29: "x-mac-ce",
  30: "x-mac-vietnamese",
  31: "x-mac-extarabic",
};
var macLanguageEncodings = {
  15: "x-mac-icelandic",
  17: "x-mac-turkish",
  18: "x-mac-croatian",
  24: "x-mac-ce",
  25: "x-mac-ce",
  26: "x-mac-ce",
  27: "x-mac-ce",
  28: "x-mac-ce",
  30: "x-mac-icelandic",
  37: "x-mac-romanian",
  38: "x-mac-ce",
  39: "x-mac-ce",
  40: "x-mac-ce",
  143: "x-mac-inuit",
  146: "x-mac-gaelic",
};
function getEncoding(i, e, t) {
  switch (i) {
    case 0:
      return utf16;
    case 1:
      return macLanguageEncodings[t] || macScriptEncodings[e];
    case 3:
      if (e === 1 || e === 10) return utf16;
      break;
  }
}
__name(getEncoding, "getEncoding");
function parseNameTable(i, e, t) {
  for (
    var r = {},
      a = new opentypeParse.Parser(i, e),
      s = a.parseUShort(),
      o = a.parseUShort(),
      d = a.offset + a.parseUShort(),
      c = 0;
    c < o;
    c++
  ) {
    var f = a.parseUShort();
    var l = a.parseUShort();
    var b = a.parseUShort();
    var _ = a.parseUShort();
    var u = nameTableNames[_] || _;
    var p = a.parseUShort();
    var m = a.parseUShort();
    var v = getLanguageCode(f, b, t);
    var w = getEncoding(f, l, b);
    if (w !== void 0 && v !== void 0) {
      var I = void 0;
      if (w === utf16) {
        I = opentypeDecode.UTF16(i, d + m, p);
      } else {
        I = opentypeDecode.MACSTRING(i, d + m, p, w);
      }
      if (I) {
        var C = r[u];
        if (C === void 0) {
          C = r[u] = {};
        }
        C[v] = I;
      }
    }
  }
  var W = 0;
  if (s === 1) {
    W = a.parseUShort();
  }
  return r;
}
__name(parseNameTable, "parseNameTable");
function reverseDict(i) {
  var e = {};
  for (var t in i) e[i[t]] = parseInt(t);
  return e;
}
__name(reverseDict, "reverseDict");
function makeNameRecord(value, value2, value3, r, a, s) {
  return new table.Record("NameRecord", [
    { name: "platformID", type: "USHORT", value },
    { name: "encodingID", type: "USHORT", value: value2 },
    { name: "languageID", type: "USHORT", value: value3 },
    { name: "nameID", type: "USHORT", value: r },
    { name: "length", type: "USHORT", value: a },
    { name: "offset", type: "USHORT", value: s },
  ]);
}
__name(makeNameRecord, "makeNameRecord");
function findSubArray(i, e) {
  var length = i.length;
  var r = e.length - length + 1;
  e: for (var a = 0; a < r; a++)
    for (; a < r; a++) {
      for (var s = 0; s < length; s++) if (e[a + s] !== i[s]) continue e;
      return a;
    }
  return -1;
}
__name(findSubArray, "findSubArray");
function addStringToPool(i, e) {
  var t = findSubArray(i, e);
  if (t < 0) {
    t = e.length;
    for (var r = 0, length = i.length; r < length; ++r) e.push(i[r]);
  }
  return t;
}
__name(addStringToPool, "addStringToPool");
function makeNameTable(i, e) {
  var t;
  var r = [];
  var a = {};
  var s = reverseDict(nameTableNames);
  for (var o in i) {
    var d = s[o];
    if (d === void 0) {
      d = o;
    }
    t = parseInt(d);
    if (isNaN(t)) throw new Error('Name table entry "' + o + '" does not exist, see nameTableNames for complete list.');
    a[t] = i[o];
    r.push(t);
  }
  for (var c = reverseDict(macLanguages), f = reverseDict(windowsLanguages), l = [], b = [], _ = 0; _ < r.length; _++) {
    t = r[_];
    var u = a[t];
    for (var p in u) {
      var m = u[p];
      var v = 1;
      var w = c[p];
      var I = macLanguageToScript[w];
      var C = getEncoding(v, I, w);
      var W = opentypeEncode.MACSTRING(m, C);
      if (W === void 0) {
        v = 0;
        w = e.indexOf(p);
        if (w < 0) {
          w = e.length;
          e.push(p);
        }
        I = 4;
        W = opentypeEncode.UTF16(m);
      }
      var T = addStringToPool(W, b);
      l.push(makeNameRecord(v, I, w, t, W.length, T));
      var k = f[p];
      if (k !== void 0) {
        var S = opentypeEncode.UTF16(m);
        var V = addStringToPool(S, b);
        l.push(makeNameRecord(3, 1, k, t, S.length, V));
      }
    }
  }
  l.sort(function (Y, te) {
    return (
      Y.platformID - te.platformID ||
      Y.encodingID - te.encodingID ||
      Y.languageID - te.languageID ||
      Y.nameID - te.nameID
    );
  });
  for (
    var z = new table.Table("name", [
        { name: "format", type: "USHORT", value: 0 },
        { name: "count", type: "USHORT", value: l.length },
        { name: "stringOffset", type: "USHORT", value: 6 + l.length * 12 },
      ]),
      X = 0;
    X < l.length;
    X++
  )
    z.fields.push({ name: "record_" + X, type: "RECORD", value: l[X] });
  z.fields.push({ name: "strings", type: "LITERAL", value: b });
  return z;
}
__name(makeNameTable, "makeNameTable");
