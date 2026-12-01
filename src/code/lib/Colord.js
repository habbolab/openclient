var ANGLE_UNITS;
var ___3;
var colordRound;
var colordClamp;
var clampHue;
var clampRgba;
var roundRgba;
var hexMatcher;
var formatHexPart;
var rgbaToHsva;
var hsvaToRgba;
var clampHsla;
var roundHsla;
var hslaToRgba;
var rgbaToHsla;
var commaHslaMatcher;
var spaceHslaMatcher;
var commaRgbaMatcher;
var spaceRgbaMatcher;
var colorParsers;
var findValidColor;
var parseColor;
var saturateHsla;
var getBrightness;
var lightenHsla;
var Colord;
var colord;
var activePlugins;
var extendColord;
var initColord = __esm(() => {
  "use strict";

  ANGLE_UNITS = { grad: 0.9, turn: 360, rad: 360 / (2 * Math.PI) };
  ___3 = __name(function (i) {
    return typeof i == "string" ? i.length > 0 : typeof i == "number";
  }, "t");
  colordRound = __name(function (i, e, t) {
    if (e === void 0) {
      e = 0;
    }
    if (t === void 0) {
      t = Math.pow(10, e);
    }
    return Math.round(t * i) / t + 0;
  }, "n");
  colordClamp = __name(function (i, e, t) {
    if (e === void 0) {
      e = 0;
    }
    if (t === void 0) {
      t = 1;
    }
    return i > t ? t : i > e ? i : e;
  }, "e");
  clampHue = __name(function (i) {
    return (i = isFinite(i) ? i % 360 : 0) > 0 ? i : i + 360;
  }, "u");
  clampRgba = __name(function (i) {
    return {
      r: colordClamp(i.r, 0, 255),
      g: colordClamp(i.g, 0, 255),
      b: colordClamp(i.b, 0, 255),
      a: colordClamp(i.a),
    };
  }, "a");
  roundRgba = __name(function (i) {
    return { r: colordRound(i.r), g: colordRound(i.g), b: colordRound(i.b), a: colordRound(i.a, 3) };
  }, "o");
  hexMatcher = /^#([0-9a-f]{3,8})$/i;
  formatHexPart = __name(function (i) {
    var e = i.toString(16);
    return e.length < 2 ? "0" + e : e;
  }, "s");
  rgbaToHsva = __name(function (i) {
    var e = i.r;
    var t = i.g;
    var r = i.b;
    var a = i.a;
    var s = Math.max(e, t, r);
    var o = s - Math.min(e, t, r);
    var d = o ? (s === e ? (t - r) / o : s === t ? 2 + (r - e) / o : 4 + (e - t) / o) : 0;
    return { h: 60 * (d < 0 ? d + 6 : d), s: s ? (o / s) * 100 : 0, v: (s / 255) * 100, a };
  }, "h");
  hsvaToRgba = __name(function (i) {
    var e = i.h;
    var t = i.s;
    var r = i.v;
    var a = i.a;
    e = (e / 360) * 6;
    t /= 100;
    r /= 100;
    var s = Math.floor(e);
    var o = r * (1 - t);
    var d = r * (1 - (e - s) * t);
    var c = r * (1 - (1 - e + s) * t);
    var f = s % 6;
    return { r: 255 * [r, d, o, o, c, r][f], g: 255 * [c, r, r, d, o, o][f], b: 255 * [o, o, c, r, r, d][f], a };
  }, "b");
  clampHsla = __name(function (i) {
    return { h: clampHue(i.h), s: colordClamp(i.s, 0, 100), l: colordClamp(i.l, 0, 100), a: colordClamp(i.a) };
  }, "g");
  roundHsla = __name(function (i) {
    return { h: colordRound(i.h), s: colordRound(i.s), l: colordRound(i.l), a: colordRound(i.a, 3) };
  }, "d");
  hslaToRgba = __name(function (i) {
    return hsvaToRgba(
      ((t = (e = i).s),
      { h: e.h, s: (t *= ((r = e.l) < 50 ? r : 100 - r) / 100) > 0 ? ((2 * t) / (r + t)) * 100 : 0, v: r + t, a: e.a }),
    );
    var e;
    var t;
    var r;
  }, "f");
  rgbaToHsla = __name(function (i) {
    return {
      h: (e = rgbaToHsva(i)).h,
      s:
        (a = ((200 - (t = e.s)) * (r = e.v)) / 100) > 0 && a < 200
          ? ((t * r) / 100 / (a <= 100 ? a : 200 - a)) * 100
          : 0,
      l: a / 2,
      a: e.a,
    };
    var e;
    var t;
    var r;
    var a;
  }, "c");
  commaHslaMatcher =
    /^hsla?\(\s*([+-]?\d*\.?\d+)(deg|rad|grad|turn)?\s*,\s*([+-]?\d*\.?\d+)%\s*,\s*([+-]?\d*\.?\d+)%\s*(?:,\s*([+-]?\d*\.?\d+)(%)?\s*)?\)$/i;
  spaceHslaMatcher =
    /^hsla?\(\s*([+-]?\d*\.?\d+)(deg|rad|grad|turn)?\s+([+-]?\d*\.?\d+)%\s+([+-]?\d*\.?\d+)%\s*(?:\/\s*([+-]?\d*\.?\d+)(%)?\s*)?\)$/i;
  commaRgbaMatcher =
    /^rgba?\(\s*([+-]?\d*\.?\d+)(%)?\s*,\s*([+-]?\d*\.?\d+)(%)?\s*,\s*([+-]?\d*\.?\d+)(%)?\s*(?:,\s*([+-]?\d*\.?\d+)(%)?\s*)?\)$/i;
  spaceRgbaMatcher =
    /^rgba?\(\s*([+-]?\d*\.?\d+)(%)?\s+([+-]?\d*\.?\d+)(%)?\s+([+-]?\d*\.?\d+)(%)?\s*(?:\/\s*([+-]?\d*\.?\d+)(%)?\s*)?\)$/i;
  colorParsers = {
    string: [
      [
        function (i) {
          var e = hexMatcher.exec(i);
          return e
            ? (i = e[1]).length <= 4
              ? {
                  r: parseInt(i[0] + i[0], 16),
                  g: parseInt(i[1] + i[1], 16),
                  b: parseInt(i[2] + i[2], 16),
                  a: i.length === 4 ? colordRound(parseInt(i[3] + i[3], 16) / 255, 2) : 1,
                }
              : i.length === 6 || i.length === 8
                ? {
                    r: parseInt(i.substr(0, 2), 16),
                    g: parseInt(i.substr(2, 2), 16),
                    b: parseInt(i.substr(4, 2), 16),
                    a: i.length === 8 ? colordRound(parseInt(i.substr(6, 2), 16) / 255, 2) : 1,
                  }
                : null
            : null;
        },
        "hex",
      ],
      [
        function (i) {
          var e = commaRgbaMatcher.exec(i) || spaceRgbaMatcher.exec(i);
          return e
            ? e[2] !== e[4] || e[4] !== e[6]
              ? null
              : clampRgba({
                  r: Number(e[1]) / (e[2] ? 100 / 255 : 1),
                  g: Number(e[3]) / (e[4] ? 100 / 255 : 1),
                  b: Number(e[5]) / (e[6] ? 100 / 255 : 1),
                  a: e[7] === void 0 ? 1 : Number(e[7]) / (e[8] ? 100 : 1),
                })
            : null;
        },
        "rgb",
      ],
      [
        function (i) {
          var e = commaHslaMatcher.exec(i) || spaceHslaMatcher.exec(i);
          if (!e) return null;
          var t;
          var r;
          var a = clampHsla({
            h: ((t = e[1]), (r = e[2]), r === void 0 && (r = "deg"), Number(t) * (ANGLE_UNITS[r] || 1)),
            s: Number(e[3]),
            l: Number(e[4]),
            a: e[5] === void 0 ? 1 : Number(e[5]) / (e[6] ? 100 : 1),
          });
          return hslaToRgba(a);
        },
        "hsl",
      ],
    ],
    object: [
      [
        function (i) {
          var e = i.r;
          var t = i.g;
          var r = i.b;
          var a = i.a;
          var s = a === void 0 ? 1 : a;
          return ___3(e) && ___3(t) && ___3(r)
            ? clampRgba({ r: Number(e), g: Number(t), b: Number(r), a: Number(s) })
            : null;
        },
        "rgb",
      ],
      [
        function (i) {
          var e = i.h;
          var t = i.s;
          var r = i.l;
          var a = i.a;
          var s = a === void 0 ? 1 : a;
          if (!___3(e) || !___3(t) || !___3(r)) return null;
          var o = clampHsla({ h: Number(e), s: Number(t), l: Number(r), a: Number(s) });
          return hslaToRgba(o);
        },
        "hsl",
      ],
      [
        function (i) {
          var e = i.h;
          var t = i.s;
          var r = i.v;
          var a = i.a;
          var s = a === void 0 ? 1 : a;
          if (!___3(e) || !___3(t) || !___3(r)) return null;
          var o = (function (d) {
            return { h: clampHue(d.h), s: colordClamp(d.s, 0, 100), v: colordClamp(d.v, 0, 100), a: colordClamp(d.a) };
          })({ h: Number(e), s: Number(t), v: Number(r), a: Number(s) });
          return hsvaToRgba(o);
        },
        "hsv",
      ],
    ],
  };
  findValidColor = __name(function (i, e) {
    for (var t = 0; t < e.length; t++) {
      var r = e[t][0](i);
      if (r) return [r, e[t][1]];
    }
    return [null, void 0];
  }, "N");
  parseColor = __name(function (i) {
    return typeof i == "string"
      ? findValidColor(i.trim(), colorParsers.string)
      : typeof i == "object" && i !== null
        ? findValidColor(i, colorParsers.object)
        : [null, void 0];
  }, "x");
  saturateHsla = __name(function (i, e) {
    var t = rgbaToHsla(i);
    return { h: t.h, s: colordClamp(t.s + 100 * e, 0, 100), l: t.l, a: t.a };
  }, "M");
  getBrightness = __name(function (i) {
    return (299 * i.r + 587 * i.g + 114 * i.b) / 1e3 / 255;
  }, "H");
  lightenHsla = __name(function (i, e) {
    var t = rgbaToHsla(i);
    return { h: t.h, s: t.s, l: colordClamp(t.l + 100 * e, 0, 100), a: t.a };
  }, "$");
  Colord = (function () {
    function i(e) {
      this.parsed = parseColor(e)[0];
      this.rgba = this.parsed || { r: 0, g: 0, b: 0, a: 1 };
    }
    __name(i, "r");
    i.prototype.isValid = function () {
      return this.parsed !== null;
    };
    i.prototype.brightness = function () {
      return colordRound(getBrightness(this.rgba), 2);
    };
    i.prototype.isDark = function () {
      return getBrightness(this.rgba) < 0.5;
    };
    i.prototype.isLight = function () {
      return getBrightness(this.rgba) >= 0.5;
    };
    i.prototype.toHex = function () {
      e = roundRgba(this.rgba);
      t = e.r;
      r = e.g;
      a = e.b;
      o = (s = e.a) < 1 ? formatHexPart(colordRound(255 * s)) : "";
      return "#" + formatHexPart(t) + formatHexPart(r) + formatHexPart(a) + o;
      var e;
      var t;
      var r;
      var a;
      var s;
      var o;
    };
    i.prototype.toRgb = function () {
      return roundRgba(this.rgba);
    };
    i.prototype.toRgbString = function () {
      e = roundRgba(this.rgba);
      t = e.r;
      r = e.g;
      a = e.b;
      return (s = e.a) < 1
        ? "rgba(" + t + ", " + r + ", " + a + ", " + s + ")"
        : "rgb(" + t + ", " + r + ", " + a + ")";
      var e;
      var t;
      var r;
      var a;
      var s;
    };
    i.prototype.toHsl = function () {
      return roundHsla(rgbaToHsla(this.rgba));
    };
    i.prototype.toHslString = function () {
      e = roundHsla(rgbaToHsla(this.rgba));
      t = e.h;
      r = e.s;
      a = e.l;
      return (s = e.a) < 1
        ? "hsla(" + t + ", " + r + "%, " + a + "%, " + s + ")"
        : "hsl(" + t + ", " + r + "%, " + a + "%)";
      var e;
      var t;
      var r;
      var a;
      var s;
    };
    i.prototype.toHsv = function () {
      e = rgbaToHsva(this.rgba);
      return { h: colordRound(e.h), s: colordRound(e.s), v: colordRound(e.v), a: colordRound(e.a, 3) };
      var e;
    };
    i.prototype.invert = function () {
      return colord({ r: 255 - (e = this.rgba).r, g: 255 - e.g, b: 255 - e.b, a: e.a });
      var e;
    };
    i.prototype.saturate = function (e) {
      if (e === void 0) {
        e = 0.1;
      }
      return colord(saturateHsla(this.rgba, e));
    };
    i.prototype.desaturate = function (e) {
      if (e === void 0) {
        e = 0.1;
      }
      return colord(saturateHsla(this.rgba, -e));
    };
    i.prototype.grayscale = function () {
      return colord(saturateHsla(this.rgba, -1));
    };
    i.prototype.lighten = function (e) {
      if (e === void 0) {
        e = 0.1;
      }
      return colord(lightenHsla(this.rgba, e));
    };
    i.prototype.darken = function (e) {
      if (e === void 0) {
        e = 0.1;
      }
      return colord(lightenHsla(this.rgba, -e));
    };
    i.prototype.rotate = function (e) {
      if (e === void 0) {
        e = 15;
      }
      return this.hue(this.hue() + e);
    };
    i.prototype.alpha = function (e) {
      return typeof e == "number"
        ? colord({ r: (t = this.rgba).r, g: t.g, b: t.b, a: e })
        : colordRound(this.rgba.a, 3);
      var t;
    };
    i.prototype.hue = function (e) {
      var t = rgbaToHsla(this.rgba);
      return typeof e == "number" ? colord({ h: e, s: t.s, l: t.l, a: t.a }) : colordRound(t.h);
    };
    i.prototype.isEqual = function (e) {
      return this.toHex() === colord(e).toHex();
    };
    return i;
  })();
  colord = __name(function (i) {
    return i instanceof Colord ? i : new Colord(i);
  }, "w");
  activePlugins = [];
  extendColord = __name(function (i) {
    i.forEach(function (e) {
      if (activePlugins.indexOf(e) < 0) {
        e(Colord, colorParsers);
        activePlugins.push(e);
      }
    });
  }, "k");
});
