var requireBase64Js = __commonJS((lfe) => {
  "use strict";

  lfe.byteLength = Yvt;
  lfe.toByteArray = Kvt;
  lfe.fromByteArray = qvt;
  var M4 = [];
  var ju = [];
  var Qvt = typeof Uint8Array < "u" ? Uint8Array : Array;
  var QYe = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  for (wI = 0, nlt = QYe.length; wI < nlt; ++wI) {
    M4[wI] = QYe[wI];
    ju[QYe.charCodeAt(wI)] = wI;
  }
  var wI;
  var nlt;
  ju[45] = 62;
  ju[95] = 63;
  function slt(i) {
    var length = i.length;
    if (length % 4 > 0) throw new Error("Invalid string. Length must be a multiple of 4");
    var t = i.indexOf("=");
    if (t === -1) {
      t = length;
    }
    var r = t === length ? 0 : 4 - (t % 4);
    return [t, r];
  }
  __name(slt, "getLens");
  function Yvt(i) {
    var e = slt(i);
    var t = e[0];
    var r = e[1];
    return ((t + r) * 3) / 4 - r;
  }
  __name(Yvt, "byteLength");
  function Xvt(i, e, t) {
    return ((e + t) * 3) / 4 - t;
  }
  __name(Xvt, "_byteLength");
  function Kvt(i) {
    var e;
    var t = slt(i);
    var r = t[0];
    var a = t[1];
    var qvt = new Qvt(Xvt(i, r, a));
    var o = 0;
    var d = a > 0 ? r - 4 : r;
    var c;
    for (c = 0; c < d; c += 4) {
      e =
        (ju[i.charCodeAt(c)] << 18) |
        (ju[i.charCodeAt(c + 1)] << 12) |
        (ju[i.charCodeAt(c + 2)] << 6) |
        ju[i.charCodeAt(c + 3)];
      qvt[o++] = (e >> 16) & 255;
      qvt[o++] = (e >> 8) & 255;
      qvt[o++] = e & 255;
    }
    if (a === 2) {
      e = (ju[i.charCodeAt(c)] << 2) | (ju[i.charCodeAt(c + 1)] >> 4);
      qvt[o++] = e & 255;
    }
    if (a === 1) {
      e = (ju[i.charCodeAt(c)] << 10) | (ju[i.charCodeAt(c + 1)] << 4) | (ju[i.charCodeAt(c + 2)] >> 2);
      qvt[o++] = (e >> 8) & 255;
      qvt[o++] = e & 255;
    }
    return qvt;
  }
  __name(Kvt, "toByteArray");
  function $vt(i) {
    return M4[(i >> 18) & 63] + M4[(i >> 12) & 63] + M4[(i >> 6) & 63] + M4[i & 63];
  }
  __name($vt, "tripletToBase64");
  function Zvt(i, e, t) {
    for (var r, a = [], s = e; s < t; s += 3) {
      r = ((i[s] << 16) & 16711680) + ((i[s + 1] << 8) & 65280) + (i[s + 2] & 255);
      a.push($vt(r));
    }
    return a.join("");
  }
  __name(Zvt, "encodeChunk");
  function qvt(i) {
    for (var e, length = i.length, r = length % 3, a = [], s = 16383, o = 0, d = length - r; o < d; o += s)
      a.push(Zvt(i, o, o + s > d ? d : o + s));
    if (r === 1) {
      e = i[length - 1];
      a.push(M4[e >> 2] + M4[(e << 4) & 63] + "==");
    } else {
      if (r === 2) {
        e = (i[length - 2] << 8) + i[length - 1];
        a.push(M4[e >> 10] + M4[(e >> 4) & 63] + M4[(e << 2) & 63] + "=");
      }
    }
    return a.join("");
  }
  __name(qvt, "fromByteArray");
});
