var ANGLE_UNITS;
var isPresent;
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
  isPresent = __name(function (value) {
    return typeof value == "string" ? value.length > 0 : typeof value == "number";
  }, "t");
  colordRound = __name(function (value, precision, factor) {
    if (precision === void 0) {
      precision = 0;
    }
    if (factor === void 0) {
      factor = Math.pow(10, precision);
    }
    return Math.round(factor * value) / factor + 0;
  }, "n");
  colordClamp = __name(function (value, min, max) {
    if (min === void 0) {
      min = 0;
    }
    if (max === void 0) {
      max = 1;
    }
    return value > max ? max : value > min ? value : min;
  }, "e");
  clampHue = __name(function (hue) {
    return (hue = isFinite(hue) ? hue % 360 : 0) > 0 ? hue : hue + 360;
  }, "u");
  clampRgba = __name(function (rgba) {
    return {
      r: colordClamp(rgba.r, 0, 255),
      g: colordClamp(rgba.g, 0, 255),
      b: colordClamp(rgba.b, 0, 255),
      a: colordClamp(rgba.a),
    };
  }, "a");
  roundRgba = __name(function (rgba) {
    return { r: colordRound(rgba.r), g: colordRound(rgba.g), b: colordRound(rgba.b), a: colordRound(rgba.a, 3) };
  }, "o");
  hexMatcher = /^#([0-9a-f]{3,8})$/i;
  formatHexPart = __name(function (value) {
    var hex = value.toString(16);
    return hex.length < 2 ? "0" + hex : hex;
  }, "s");
  rgbaToHsva = __name(function (rgba) {
    var red = rgba.r;
    var green = rgba.g;
    var blue = rgba.b;
    var alpha = rgba.a;
    var max = Math.max(red, green, blue);
    var delta = max - Math.min(red, green, blue);
    var hueSegment = delta
      ? max === red
        ? (green - blue) / delta
        : max === green
          ? 2 + (blue - red) / delta
          : 4 + (red - green) / delta
      : 0;
    return {
      h: 60 * (hueSegment < 0 ? hueSegment + 6 : hueSegment),
      s: max ? (delta / max) * 100 : 0,
      v: (max / 255) * 100,
      a: alpha,
    };
  }, "h");
  hsvaToRgba = __name(function (hsva) {
    var hue = hsva.h;
    var saturation = hsva.s;
    var value = hsva.v;
    var alpha = hsva.a;
    hue = (hue / 360) * 6;
    saturation /= 100;
    value /= 100;
    var sector = Math.floor(hue);
    var minChannel = value * (1 - saturation);
    var descendingChannel = value * (1 - (hue - sector) * saturation);
    var ascendingChannel = value * (1 - (1 - hue + sector) * saturation);
    var sectorIndex = sector % 6;
    return {
      r: 255 * [value, descendingChannel, minChannel, minChannel, ascendingChannel, value][sectorIndex],
      g: 255 * [ascendingChannel, value, value, descendingChannel, minChannel, minChannel][sectorIndex],
      b: 255 * [minChannel, minChannel, ascendingChannel, value, value, descendingChannel][sectorIndex],
      a: alpha,
    };
  }, "b");
  clampHsla = __name(function (hsla) {
    return {
      h: clampHue(hsla.h),
      s: colordClamp(hsla.s, 0, 100),
      l: colordClamp(hsla.l, 0, 100),
      a: colordClamp(hsla.a),
    };
  }, "g");
  roundHsla = __name(function (hsla) {
    return { h: colordRound(hsla.h), s: colordRound(hsla.s), l: colordRound(hsla.l), a: colordRound(hsla.a, 3) };
  }, "d");
  hslaToRgba = __name(function (hsla) {
    return hsvaToRgba(
      ((scaledSaturation = (sourceHsla = hsla).s),
      {
        h: sourceHsla.h,
        s:
          (scaledSaturation *= ((lightness = sourceHsla.l) < 50 ? lightness : 100 - lightness) / 100) > 0
            ? ((2 * scaledSaturation) / (lightness + scaledSaturation)) * 100
            : 0,
        v: lightness + scaledSaturation,
        a: sourceHsla.a,
      }),
    );
    var sourceHsla;
    var scaledSaturation;
    var lightness;
  }, "f");
  rgbaToHsla = __name(function (rgba) {
    return {
      h: (hsva = rgbaToHsva(rgba)).h,
      s:
        (doubleLightness = ((200 - (saturation = hsva.s)) * (value = hsva.v)) / 100) > 0 && doubleLightness < 200
          ? ((saturation * value) / 100 / (doubleLightness <= 100 ? doubleLightness : 200 - doubleLightness)) * 100
          : 0,
      l: doubleLightness / 2,
      a: hsva.a,
    };
    var hsva;
    var saturation;
    var value;
    var doubleLightness;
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
        function (text) {
          var match = hexMatcher.exec(text);
          return match
            ? (text = match[1]).length <= 4
              ? {
                  r: parseInt(text[0] + text[0], 16),
                  g: parseInt(text[1] + text[1], 16),
                  b: parseInt(text[2] + text[2], 16),
                  a: text.length === 4 ? colordRound(parseInt(text[3] + text[3], 16) / 255, 2) : 1,
                }
              : text.length === 6 || text.length === 8
                ? {
                    r: parseInt(text.substr(0, 2), 16),
                    g: parseInt(text.substr(2, 2), 16),
                    b: parseInt(text.substr(4, 2), 16),
                    a: text.length === 8 ? colordRound(parseInt(text.substr(6, 2), 16) / 255, 2) : 1,
                  }
                : null
            : null;
        },
        "hex",
      ],
      [
        function (text) {
          var match = commaRgbaMatcher.exec(text) || spaceRgbaMatcher.exec(text);
          return match
            ? match[2] !== match[4] || match[4] !== match[6]
              ? null
              : clampRgba({
                  r: Number(match[1]) / (match[2] ? 100 / 255 : 1),
                  g: Number(match[3]) / (match[4] ? 100 / 255 : 1),
                  b: Number(match[5]) / (match[6] ? 100 / 255 : 1),
                  a: match[7] === void 0 ? 1 : Number(match[7]) / (match[8] ? 100 : 1),
                })
            : null;
        },
        "rgb",
      ],
      [
        function (text) {
          var match = commaHslaMatcher.exec(text) || spaceHslaMatcher.exec(text);
          if (!match) return null;
          var angleValue;
          var angleUnit;
          var hsla = clampHsla({
            h:
              ((angleValue = match[1]),
              (angleUnit = match[2]),
              angleUnit === void 0 && (angleUnit = "deg"),
              Number(angleValue) * (ANGLE_UNITS[angleUnit] || 1)),
            s: Number(match[3]),
            l: Number(match[4]),
            a: match[5] === void 0 ? 1 : Number(match[5]) / (match[6] ? 100 : 1),
          });
          return hslaToRgba(hsla);
        },
        "hsl",
      ],
    ],
    object: [
      [
        function (input) {
          var red = input.r;
          var green = input.g;
          var blue = input.b;
          var alpha = input.a;
          var alphaWithDefault = alpha === void 0 ? 1 : alpha;
          return isPresent(red) && isPresent(green) && isPresent(blue)
            ? clampRgba({ r: Number(red), g: Number(green), b: Number(blue), a: Number(alphaWithDefault) })
            : null;
        },
        "rgb",
      ],
      [
        function (input) {
          var hue = input.h;
          var saturation = input.s;
          var lightness = input.l;
          var alpha = input.a;
          var alphaWithDefault = alpha === void 0 ? 1 : alpha;
          if (!isPresent(hue) || !isPresent(saturation) || !isPresent(lightness)) return null;
          var hsla = clampHsla({
            h: Number(hue),
            s: Number(saturation),
            l: Number(lightness),
            a: Number(alphaWithDefault),
          });
          return hslaToRgba(hsla);
        },
        "hsl",
      ],
      [
        function (input) {
          var hue = input.h;
          var saturation = input.s;
          var value = input.v;
          var alpha = input.a;
          var alphaWithDefault = alpha === void 0 ? 1 : alpha;
          if (!isPresent(hue) || !isPresent(saturation) || !isPresent(value)) return null;
          var clampedHsva = (function (hsva) {
            return {
              h: clampHue(hsva.h),
              s: colordClamp(hsva.s, 0, 100),
              v: colordClamp(hsva.v, 0, 100),
              a: colordClamp(hsva.a),
            };
          })({ h: Number(hue), s: Number(saturation), v: Number(value), a: Number(alphaWithDefault) });
          return hsvaToRgba(clampedHsva);
        },
        "hsv",
      ],
    ],
  };
  findValidColor = __name(function (input, parsers) {
    for (var index = 0; index < parsers.length; index++) {
      var result = parsers[index][0](input);
      if (result) return [result, parsers[index][1]];
    }
    return [null, void 0];
  }, "N");
  parseColor = __name(function (input) {
    return typeof input == "string"
      ? findValidColor(input.trim(), colorParsers.string)
      : typeof input == "object" && input !== null
        ? findValidColor(input, colorParsers.object)
        : [null, void 0];
  }, "x");
  saturateHsla = __name(function (rgba, amount) {
    var hsla = rgbaToHsla(rgba);
    return { h: hsla.h, s: colordClamp(hsla.s + 100 * amount, 0, 100), l: hsla.l, a: hsla.a };
  }, "M");
  getBrightness = __name(function (rgba) {
    return (299 * rgba.r + 587 * rgba.g + 114 * rgba.b) / 1e3 / 255;
  }, "H");
  lightenHsla = __name(function (rgba, amount) {
    var hsla = rgbaToHsla(rgba);
    return { h: hsla.h, s: hsla.s, l: colordClamp(hsla.l + 100 * amount, 0, 100), a: hsla.a };
  }, "$");
  Colord = (function () {
    function ColordConstructor(input) {
      this.parsed = parseColor(input)[0];
      this.rgba = this.parsed || { r: 0, g: 0, b: 0, a: 1 };
    }
    __name(ColordConstructor, "r");
    ColordConstructor.prototype.isValid = function () {
      return this.parsed !== null;
    };
    ColordConstructor.prototype.brightness = function () {
      return colordRound(getBrightness(this.rgba), 2);
    };
    ColordConstructor.prototype.isDark = function () {
      return getBrightness(this.rgba) < 0.5;
    };
    ColordConstructor.prototype.isLight = function () {
      return getBrightness(this.rgba) >= 0.5;
    };
    ColordConstructor.prototype.toHex = function () {
      rounded = roundRgba(this.rgba);
      red = rounded.r;
      green = rounded.g;
      blue = rounded.b;
      alphaHex = (alpha = rounded.a) < 1 ? formatHexPart(colordRound(255 * alpha)) : "";
      return "#" + formatHexPart(red) + formatHexPart(green) + formatHexPart(blue) + alphaHex;
      var rounded;
      var red;
      var green;
      var blue;
      var alpha;
      var alphaHex;
    };
    ColordConstructor.prototype.toRgb = function () {
      return roundRgba(this.rgba);
    };
    ColordConstructor.prototype.toRgbString = function () {
      rounded = roundRgba(this.rgba);
      red = rounded.r;
      green = rounded.g;
      blue = rounded.b;
      return (alpha = rounded.a) < 1
        ? "rgba(" + red + ", " + green + ", " + blue + ", " + alpha + ")"
        : "rgb(" + red + ", " + green + ", " + blue + ")";
      var rounded;
      var red;
      var green;
      var blue;
      var alpha;
    };
    ColordConstructor.prototype.toHsl = function () {
      return roundHsla(rgbaToHsla(this.rgba));
    };
    ColordConstructor.prototype.toHslString = function () {
      hsla = roundHsla(rgbaToHsla(this.rgba));
      hue = hsla.h;
      saturation = hsla.s;
      lightness = hsla.l;
      return (alpha = hsla.a) < 1
        ? "hsla(" + hue + ", " + saturation + "%, " + lightness + "%, " + alpha + ")"
        : "hsl(" + hue + ", " + saturation + "%, " + lightness + "%)";
      var hsla;
      var hue;
      var saturation;
      var lightness;
      var alpha;
    };
    ColordConstructor.prototype.toHsv = function () {
      hsva = rgbaToHsva(this.rgba);
      return { h: colordRound(hsva.h), s: colordRound(hsva.s), v: colordRound(hsva.v), a: colordRound(hsva.a, 3) };
      var hsva;
    };
    ColordConstructor.prototype.invert = function () {
      return colord({ r: 255 - (rgba = this.rgba).r, g: 255 - rgba.g, b: 255 - rgba.b, a: rgba.a });
      var rgba;
    };
    ColordConstructor.prototype.saturate = function (amount) {
      if (amount === void 0) {
        amount = 0.1;
      }
      return colord(saturateHsla(this.rgba, amount));
    };
    ColordConstructor.prototype.desaturate = function (amount) {
      if (amount === void 0) {
        amount = 0.1;
      }
      return colord(saturateHsla(this.rgba, -amount));
    };
    ColordConstructor.prototype.grayscale = function () {
      return colord(saturateHsla(this.rgba, -1));
    };
    ColordConstructor.prototype.lighten = function (amount) {
      if (amount === void 0) {
        amount = 0.1;
      }
      return colord(lightenHsla(this.rgba, amount));
    };
    ColordConstructor.prototype.darken = function (amount) {
      if (amount === void 0) {
        amount = 0.1;
      }
      return colord(lightenHsla(this.rgba, -amount));
    };
    ColordConstructor.prototype.rotate = function (degrees) {
      if (degrees === void 0) {
        degrees = 15;
      }
      return this.hue(this.hue() + degrees);
    };
    ColordConstructor.prototype.alpha = function (alpha) {
      return typeof alpha == "number"
        ? colord({ r: (rgba = this.rgba).r, g: rgba.g, b: rgba.b, a: alpha })
        : colordRound(this.rgba.a, 3);
      var rgba;
    };
    ColordConstructor.prototype.hue = function (hue) {
      var hsla = rgbaToHsla(this.rgba);
      return typeof hue == "number" ? colord({ h: hue, s: hsla.s, l: hsla.l, a: hsla.a }) : colordRound(hsla.h);
    };
    ColordConstructor.prototype.isEqual = function (other) {
      return this.toHex() === colord(other).toHex();
    };
    return ColordConstructor;
  })();
  colord = __name(function (input) {
    return input instanceof Colord ? input : new Colord(input);
  }, "w");
  activePlugins = [];
  extendColord = __name(function (plugins) {
    plugins.forEach(function (plugin) {
      if (activePlugins.indexOf(plugin) < 0) {
        plugin(Colord, colorParsers);
        activePlugins.push(plugin);
      }
    });
  }, "k");
});
