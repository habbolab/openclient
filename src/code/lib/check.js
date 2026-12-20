var check = { fail: fail, argument: argument, assert: argument };
var LIMIT16 = 32768;
var ___rr = 2147483648;
var opentypeDecode = {};
var opentypeEncode = {};
var opentypeSizeOf = {};
function constant(i) {
  return function () {
    return i;
  };
}
__name(constant, "constant");
opentypeEncode.BYTE = function (i) {
  check.argument(i >= 0 && i <= 255, "Byte value should be between 0 and 255.");
  return [i];
};
opentypeSizeOf.BYTE = constant(1);
opentypeEncode.CHAR = function (i) {
  return [i.charCodeAt(0)];
};
opentypeSizeOf.CHAR = constant(1);
opentypeEncode.CHARARRAY = function (i) {
  if (typeof i > "u") {
    i = "";
    console.warn(
      "Undefined CHARARRAY encountered and treated as an empty string. This is probably caused by a missing glyph name.",
    );
  }
  for (var e = [], t = 0; t < i.length; t += 1) e[t] = i.charCodeAt(t);
  return e;
};
opentypeSizeOf.CHARARRAY = function (i) {
  return typeof i > "u" ? 0 : i.length;
};
opentypeEncode.USHORT = function (i) {
  return [(i >> 8) & 255, i & 255];
};
opentypeSizeOf.USHORT = constant(2);
opentypeEncode.SHORT = function (i) {
  if (i >= LIMIT16) {
    i = -(2 * LIMIT16 - i);
  }
  return [(i >> 8) & 255, i & 255];
};
opentypeSizeOf.SHORT = constant(2);
opentypeEncode.UINT24 = function (i) {
  return [(i >> 16) & 255, (i >> 8) & 255, i & 255];
};
opentypeSizeOf.UINT24 = constant(3);
opentypeEncode.ULONG = function (i) {
  return [(i >> 24) & 255, (i >> 16) & 255, (i >> 8) & 255, i & 255];
};
opentypeSizeOf.ULONG = constant(4);
opentypeEncode.LONG = function (i) {
  if (i >= ___rr) {
    i = -(2 * ___rr - i);
  }
  return [(i >> 24) & 255, (i >> 16) & 255, (i >> 8) & 255, i & 255];
};
opentypeSizeOf.LONG = constant(4);
opentypeEncode.FIXED = opentypeEncode.ULONG;
opentypeSizeOf.FIXED = opentypeSizeOf.ULONG;
opentypeEncode.FWORD = opentypeEncode.SHORT;
opentypeSizeOf.FWORD = opentypeSizeOf.SHORT;
opentypeEncode.UFWORD = opentypeEncode.USHORT;
opentypeSizeOf.UFWORD = opentypeSizeOf.USHORT;
opentypeEncode.LONGDATETIME = function (i) {
  return [0, 0, 0, 0, (i >> 24) & 255, (i >> 16) & 255, (i >> 8) & 255, i & 255];
};
opentypeSizeOf.LONGDATETIME = constant(8);
opentypeEncode.TAG = function (i) {
  check.argument(i.length === 4, "Tag should be exactly 4 ASCII characters.");
  return [i.charCodeAt(0), i.charCodeAt(1), i.charCodeAt(2), i.charCodeAt(3)];
};
opentypeSizeOf.TAG = constant(4);
opentypeEncode.Card8 = opentypeEncode.BYTE;
opentypeSizeOf.Card8 = opentypeSizeOf.BYTE;
opentypeEncode.Card16 = opentypeEncode.USHORT;
opentypeSizeOf.Card16 = opentypeSizeOf.USHORT;
opentypeEncode.OffSize = opentypeEncode.BYTE;
opentypeSizeOf.OffSize = opentypeSizeOf.BYTE;
opentypeEncode.SID = opentypeEncode.USHORT;
opentypeSizeOf.SID = opentypeSizeOf.USHORT;
opentypeEncode.NUMBER = function (i) {
  return i >= -107 && i <= 107
    ? [i + 139]
    : i >= 108 && i <= 1131
      ? ((i = i - 108), [(i >> 8) + 247, i & 255])
      : i >= -1131 && i <= -108
        ? ((i = -i - 108), [(i >> 8) + 251, i & 255])
        : i >= -32768 && i <= 32767
          ? opentypeEncode.NUMBER16(i)
          : opentypeEncode.NUMBER32(i);
};
opentypeSizeOf.NUMBER = function (i) {
  return opentypeEncode.NUMBER(i).length;
};
opentypeEncode.NUMBER16 = function (i) {
  return [28, (i >> 8) & 255, i & 255];
};
opentypeSizeOf.NUMBER16 = constant(3);
opentypeEncode.NUMBER32 = function (i) {
  return [29, (i >> 24) & 255, (i >> 16) & 255, (i >> 8) & 255, i & 255];
};
opentypeSizeOf.NUMBER32 = constant(5);
opentypeEncode.REAL = function (i) {
  var e = i.toString();
  var t = /\.(\d*?)(?:9{5,20}|0{5,20})\d{0,2}(?:e(.+)|$)/.exec(e);
  if (t) {
    var r = parseFloat("1e" + ((t[2] ? +t[2] : 0) + t[1].length));
    e = (Math.round(i * r) / r).toString();
  }
  for (var a = "", s = 0, length = e.length; s < length; s += 1) {
    var d = e[s];
    if (d === "e") {
      a += e[++s] === "-" ? "c" : "b";
    } else {
      if (d === ".") {
        a += "a";
      } else {
        if (d === "-") {
          a += "e";
        } else {
          a += d;
        }
      }
    }
  }
  a += a.length & 1 ? "f" : "ff";
  for (var c = [30], f = 0, length2 = a.length; f < length2; f += 2) c.push(parseInt(a.substr(f, 2), 16));
  return c;
};
opentypeSizeOf.REAL = function (i) {
  return opentypeEncode.REAL(i).length;
};
opentypeEncode.NAME = opentypeEncode.CHARARRAY;
opentypeSizeOf.NAME = opentypeSizeOf.CHARARRAY;
opentypeEncode.STRING = opentypeEncode.CHARARRAY;
opentypeSizeOf.STRING = opentypeSizeOf.CHARARRAY;
opentypeDecode.UTF8 = function (i, e, t) {
  for (var r = [], a = t, s = 0; s < a; s++, e += 1) r[s] = i.getUint8(e);
  return String.fromCharCode.apply(null, r);
};
opentypeDecode.UTF16 = function (i, e, t) {
  for (var r = [], a = t / 2, s = 0; s < a; s++, e += 2) r[s] = i.getUint16(e);
  return String.fromCharCode.apply(null, r);
};
opentypeEncode.UTF16 = function (i) {
  for (var e = [], t = 0; t < i.length; t += 1) {
    var r = i.charCodeAt(t);
    e[e.length] = (r >> 8) & 255;
    e[e.length] = r & 255;
  }
  return e;
};
opentypeSizeOf.UTF16 = function (i) {
  return i.length * 2;
};
