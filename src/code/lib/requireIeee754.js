var requireIeee754 = __commonJS((aje) => {
  "use strict";

  aje.read = function (i, e, t, r, a) {
    var s;
    var o;
    var d = a * 8 - r - 1;
    var c = (1 << d) - 1;
    var f = c >> 1;
    var l = -7;
    var b = t ? a - 1 : 0;
    var _ = t ? -1 : 1;
    var u = i[e + b];
    for (b += _, s = u & ((1 << -l) - 1), u >>= -l, l += d; l > 0; s = s * 256 + i[e + b], b += _, l -= 8);
    for (o = s & ((1 << -l) - 1), s >>= -l, l += r; l > 0; o = o * 256 + i[e + b], b += _, l -= 8);
    if (s === 0) s = 1 - f;
    else {
      if (s === c) return o ? NaN : (u ? -1 : 1) * (1 / 0);
      o = o + Math.pow(2, r);
      s = s - f;
    }
    return (u ? -1 : 1) * o * Math.pow(2, s - r);
  };
  aje.write = function (i, e, t, r, a, s) {
    var o;
    var d;
    var c;
    var f = s * 8 - a - 1;
    var l = (1 << f) - 1;
    var b = l >> 1;
    var _ = a === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0;
    var u = r ? 0 : s - 1;
    var p = r ? 1 : -1;
    var m = e < 0 || (e === 0 && 1 / e < 0) ? 1 : 0;
    for (
      e = Math.abs(e),
        isNaN(e) || e === 1 / 0
          ? ((d = isNaN(e) ? 1 : 0), (o = l))
          : ((o = Math.floor(Math.log(e) / Math.LN2)),
            e * (c = Math.pow(2, -o)) < 1 && (o--, (c *= 2)),
            o + b >= 1 ? (e += _ / c) : (e += _ * Math.pow(2, 1 - b)),
            e * c >= 2 && (o++, (c /= 2)),
            o + b >= l
              ? ((d = 0), (o = l))
              : o + b >= 1
                ? ((d = (e * c - 1) * Math.pow(2, a)), (o = o + b))
                : ((d = e * Math.pow(2, b - 1) * Math.pow(2, a)), (o = 0)));
      a >= 8;
      i[t + u] = d & 255, u += p, d /= 256, a -= 8
    );
    for (o = (o << a) | d, f += a; f > 0; i[t + u] = o & 255, u += p, o /= 256, f -= 8);
    i[t + u - p] |= m * 128;
  };
});
