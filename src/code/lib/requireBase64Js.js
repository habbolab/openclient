var requireBase64Js = __commonJS((Dde) => {
  "use strict";

  Dde.byteLength = Xpt;
  Dde.toByteArray = $pt;
  Dde.fromByteArray = Jpt;
  var t2 = [];
  var Cu = [];
  var Ypt = typeof Uint8Array < "u" ? Uint8Array : Array;
  var ije = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  for (Ly = 0, hdt = ije.length; Ly < hdt; ++Ly) {
    t2[Ly] = ije[Ly];
    Cu[ije.charCodeAt(Ly)] = Ly;
  }
  var Ly;
  var hdt;
  Cu[45] = 62;
  Cu[95] = 63;
  function pdt(i) {
    var e = i.length;
    if (e % 4 > 0) throw new Error("Invalid string. Length must be a multiple of 4");
    var t = i.indexOf("=");
    if (t === -1) {
      t = e;
    }
    var r = t === e ? 0 : 4 - (t % 4);
    return [t, r];
  }
  __name(pdt, "getLens");
  function Xpt(i) {
    var e = pdt(i);
    var t = e[0];
    var r = e[1];
    return ((t + r) * 3) / 4 - r;
  }
  __name(Xpt, "byteLength");
  function Kpt(i, e, t) {
    return ((e + t) * 3) / 4 - t;
  }
  __name(Kpt, "_byteLength");
  function $pt(i) {
    var e;
    var t = pdt(i);
    var r = t[0];
    var a = t[1];
    var s = new Ypt(Kpt(i, r, a));
    var o = 0;
    var d = a > 0 ? r - 4 : r;
    var c;
    for (c = 0; c < d; c += 4) {
      e =
        (Cu[i.charCodeAt(c)] << 18) |
        (Cu[i.charCodeAt(c + 1)] << 12) |
        (Cu[i.charCodeAt(c + 2)] << 6) |
        Cu[i.charCodeAt(c + 3)];
      s[o++] = (e >> 16) & 255;
      s[o++] = (e >> 8) & 255;
      s[o++] = e & 255;
    }
    if (a === 2) {
      e = (Cu[i.charCodeAt(c)] << 2) | (Cu[i.charCodeAt(c + 1)] >> 4);
      s[o++] = e & 255;
    }
    if (a === 1) {
      e = (Cu[i.charCodeAt(c)] << 10) | (Cu[i.charCodeAt(c + 1)] << 4) | (Cu[i.charCodeAt(c + 2)] >> 2);
      s[o++] = (e >> 8) & 255;
      s[o++] = e & 255;
    }
    return s;
  }
  __name($pt, "toByteArray");
  function Zpt(i) {
    return t2[(i >> 18) & 63] + t2[(i >> 12) & 63] + t2[(i >> 6) & 63] + t2[i & 63];
  }
  __name(Zpt, "tripletToBase64");
  function qpt(i, e, t) {
    for (var r, a = [], s = e; s < t; s += 3) {
      r = ((i[s] << 16) & 16711680) + ((i[s + 1] << 8) & 65280) + (i[s + 2] & 255);
      a.push(Zpt(r));
    }
    return a.join("");
  }
  __name(qpt, "encodeChunk");
  function Jpt(i) {
    for (var e, t = i.length, r = t % 3, a = [], s = 16383, o = 0, d = t - r; o < d; o += s)
      a.push(qpt(i, o, o + s > d ? d : o + s));
    if (r === 1) {
      e = i[t - 1];
      a.push(t2[e >> 2] + t2[(e << 4) & 63] + "==");
    } else {
      if (r === 2) {
        e = (i[t - 2] << 8) + i[t - 1];
        a.push(t2[e >> 10] + t2[(e >> 4) & 63] + t2[(e << 2) & 63] + "=");
      }
    }
    return a.join("");
  }
  __name(Jpt, "fromByteArray");
});
