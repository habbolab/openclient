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
var getLuminance;
var adjustLightness;
var Colord_;
var colord_;
var installedPlugins;
var extendColordPlugins;
var initColord = __esm(() => {
  "use strict";

  for (
    ANGLE_UNITS = { grad: 0.9, turn: 360, rad: 360 / (2 * Math.PI) },
      isPresent = function (value) {
        return typeof value == "string" ? value.length > 0 : typeof value == "number";
      },
      colordRound = function (value, precision, factor) {
        if (precision === void 0) {
          precision = 0;
        }
        if (factor === void 0) {
          factor = Math.pow(10, precision);
        }
        return Math.round(factor * value) / factor + 0;
      },
      colordClamp = function (value) {
        var rounded = Math.round(100 * value) / 100;
        return Math.round(255 * rounded) === 255 * value ? rounded : Math.round(1e3 * value) / 1e3;
      },
      clampHue = function (value, min, max) {
        if (min === void 0) {
          min = 0;
        }
        if (max === void 0) {
          max = 1;
        }
        return value > max ? max : value > min ? value : min;
      },
      clampRgba = function (hue) {
        return (hue = isFinite(hue) ? hue % 360 : 0) < 0 ? hue + 360 : hue;
      },
      roundRgba = function (value, precision) {
        if (precision === void 0) {
          precision = 0;
        }
        return colordRound(precision ? value : value + 1e-9, precision) % 360;
      },
      hexMatcher = function (rgba) {
        return {
          r: clampHue(rgba.r, 0, 255),
          g: clampHue(rgba.g, 0, 255),
          b: clampHue(rgba.b, 0, 255),
          a: clampHue(rgba.a),
        };
      },
      formatHexPart = function (rgba) {
        return { r: colordRound(rgba.r), g: colordRound(rgba.g), b: colordRound(rgba.b), a: colordClamp(rgba.a) };
      },
      rgbaToHsva = /^#([0-9a-f]{3,8})$/i,
      hsvaToRgba = function (value, index) {
        var charCode = value.charCodeAt(index);
        return (15 & charCode) + 9 * (charCode >> 6);
      },
      clampHsla = function (text, index) {
        return (hsvaToRgba(text, index) << 4) | hsvaToRgba(text, index + 1);
      },
      roundHsla = [],
      hslaToRgba = 0;
    hslaToRgba < 256;
    hslaToRgba++
  )
    roundHsla.push((hslaToRgba < 16 ? "0" : "") + hslaToRgba.toString(16));
  rgbaToHsla = __name(function (channel) {
    return roundHsla[clampHue(channel, 0, 255)];
  }, "v");
  commaHslaMatcher = __name(function (rgba) {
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
  }, "c");
  spaceHslaMatcher = __name(function (hsva) {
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
    var h = __name(function (channel) {
      return Math.round(255e9 * channel) / 1e9 + 0;
    }, "h");
    return {
      r: h([value, descendingChannel, minChannel, minChannel, ascendingChannel, value][sectorIndex]),
      g: h([ascendingChannel, value, value, descendingChannel, minChannel, minChannel][sectorIndex]),
      b: h([minChannel, minChannel, ascendingChannel, value, value, descendingChannel][sectorIndex]),
      a: alpha,
    };
  }, "g");
  commaRgbaMatcher = __name(function (hsla) {
    return { h: clampRgba(hsla.h), s: clampHue(hsla.s, 0, 100), l: clampHue(hsla.l, 0, 100), a: clampHue(hsla.a) };
  }, "p");
  spaceRgbaMatcher = __name(function (hsla) {
    return { h: roundRgba(hsla.h), s: colordRound(hsla.s + 1e-9), l: colordRound(hsla.l), a: colordClamp(hsla.a) };
  }, "m");
  colorParsers = __name(function (hsla) {
    return spaceHslaMatcher(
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
  }, "y");
  findValidColor = __name(function (rgba) {
    return {
      h: (hsva = commaHslaMatcher(rgba)).h,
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
  }, "N");
  parseColor =
    /^hsla?\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(deg|rad|grad|turn)?\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)%\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)%\s*(?:,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*)?\)$/i;
  saturateHsla =
    /^hsla?\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(deg|rad|grad|turn)?\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)%?\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)%?\s*(?:\/\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*)?\)$/i;
  getBrightness =
    /^rgba?\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*(?:,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*)?\)$/i;
  lightenHsla =
    /^rgba?\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*(?:\/\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*)?\)$/i;
  Colord = {
    string: [
      [
        function (text) {
          if (!rgbaToHsva.test(text)) return null;
          var length = text.length;
          return length <= 5
            ? {
                r: 17 * hsvaToRgba(text, 1),
                g: 17 * hsvaToRgba(text, 2),
                b: 17 * hsvaToRgba(text, 3),
                a: length === 5 ? (17 * hsvaToRgba(text, 4)) / 255 : 1,
              }
            : length === 7 || length === 9
              ? {
                  r: clampHsla(text, 1),
                  g: clampHsla(text, 3),
                  b: clampHsla(text, 5),
                  a: length === 9 ? clampHsla(text, 7) / 255 : 1,
                }
              : null;
        },
        "hex",
      ],
      [
        function (text) {
          var rgbMatch = getBrightness.exec(text);
          if (rgbMatch && (rgbMatch[2] !== rgbMatch[4] || rgbMatch[4] !== rgbMatch[6])) return null;
          var match = rgbMatch || lightenHsla.exec(text);
          return match
            ? hexMatcher({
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
          var match = parseColor.exec(text) || saturateHsla.exec(text);
          if (!match) return null;
          var angleValue;
          var angleUnit;
          var hsla = commaRgbaMatcher({
            h:
              ((angleValue = match[1]),
              (angleUnit = match[2]),
              angleUnit === void 0 && (angleUnit = "deg"),
              Number(angleValue) * (ANGLE_UNITS[angleUnit.toLowerCase()] || 1)),
            s: Number(match[3]),
            l: Number(match[4]),
            a: match[5] === void 0 ? 1 : Number(match[5]) / (match[6] ? 100 : 1),
          });
          return colorParsers(hsla);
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
            ? hexMatcher({ r: Number(red), g: Number(green), b: Number(blue), a: Number(alphaWithDefault) })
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
          var hsla = commaRgbaMatcher({
            h: Number(hue),
            s: Number(saturation),
            l: Number(lightness),
            a: Number(alphaWithDefault),
          });
          return colorParsers(hsla);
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
              h: clampRgba(hsva.h),
              s: clampHue(hsva.s, 0, 100),
              v: clampHue(hsva.v, 0, 100),
              a: clampHue(hsva.a),
            };
          })({ h: Number(hue), s: Number(saturation), v: Number(value), a: Number(alphaWithDefault) });
          return spaceHslaMatcher(clampedHsva);
        },
        "hsv",
      ],
    ],
  };
  colord = __name(function (input, parsers) {
    for (var index = 0; index < parsers.length; index++) {
      var result = parsers[index][0](input);
      if (result) return [result, parsers[index][1]];
    }
    return [null, void 0];
  }, "j");
  activePlugins = __name(function (input) {
    return typeof input == "string"
      ? colord(input.trim(), Colord.string)
      : typeof input == "object" && input !== null
        ? colord(input, Colord.object)
        : [null, void 0];
  }, "S");
  extendColord = __name(function (rgba, amount, relative) {
    var hsla = findValidColor(rgba);
    return { h: hsla.h, s: clampHue(hsla.s + amount * (relative ? hsla.s : 100), 0, 100), l: hsla.l, a: hsla.a };
  }, "C");
  getLuminance = __name(function (rgba) {
    return (299 * rgba.r + 587 * rgba.g + 114 * rgba.b) / 1e3 / 255;
  }, "E");
  adjustLightness = __name(function (rgba, amount, relative) {
    var hsla = findValidColor(rgba);
    return { h: hsla.h, s: hsla.s, l: clampHue(hsla.l + amount * (relative ? hsla.l : 100), 0, 100), a: hsla.a };
  }, "L");
  Colord_ = (function () {
    function ColordConstructor(input) {
      this.parsed = activePlugins(input)[0];
      this.rgba = this.parsed || { r: 0, g: 0, b: 0, a: 1 };
    }
    __name(ColordConstructor, "r");
    ColordConstructor.prototype.isValid = function () {
      return this.parsed !== null;
    };
    ColordConstructor.prototype.brightness = function () {
      return colordRound(getLuminance(this.rgba) + 1e-9, 2);
    };
    ColordConstructor.prototype.isDark = function () {
      return getLuminance(this.rgba) < 0.5;
    };
    ColordConstructor.prototype.isLight = function () {
      return getLuminance(this.rgba) >= 0.5;
    };
    ColordConstructor.prototype.toHex = function () {
      rounded = formatHexPart(this.rgba);
      red = rounded.r;
      green = rounded.g;
      blue = rounded.b;
      alphaHex = (alpha = rounded.a) < 1 ? rgbaToHsla(colordRound(255 * alpha)) : "";
      return "#" + rgbaToHsla(red) + rgbaToHsla(green) + rgbaToHsla(blue) + alphaHex;
      var rounded;
      var red;
      var green;
      var blue;
      var alpha;
      var alphaHex;
    };
    ColordConstructor.prototype.toRgb = function () {
      return formatHexPart(this.rgba);
    };
    ColordConstructor.prototype.toRgbString = function () {
      rounded = formatHexPart(this.rgba);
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
      return spaceRgbaMatcher(findValidColor(this.rgba));
    };
    ColordConstructor.prototype.toHslString = function () {
      hsla = spaceRgbaMatcher(findValidColor(this.rgba));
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
      hsva = commaHslaMatcher(this.rgba);
      return { h: roundRgba(hsva.h), s: colordRound(hsva.s + 1e-9), v: colordRound(hsva.v), a: colordClamp(hsva.a) };
      var hsva;
    };
    ColordConstructor.prototype.invert = function () {
      return colord_({ r: 255 - (rgba = this.rgba).r, g: 255 - rgba.g, b: 255 - rgba.b, a: rgba.a });
      var rgba;
    };
    ColordConstructor.prototype.saturate = function (amount, options) {
      if (amount === void 0) {
        amount = 0.1;
      }
      return colord_(extendColord(this.rgba, amount, options?.relative));
    };
    ColordConstructor.prototype.desaturate = function (amount, options) {
      if (amount === void 0) {
        amount = 0.1;
      }
      return colord_(extendColord(this.rgba, -amount, options?.relative));
    };
    ColordConstructor.prototype.grayscale = function () {
      return colord_(extendColord(this.rgba, -1));
    };
    ColordConstructor.prototype.lighten = function (amount, options) {
      if (amount === void 0) {
        amount = 0.1;
      }
      return colord_(adjustLightness(this.rgba, amount, options?.relative));
    };
    ColordConstructor.prototype.darken = function (amount, options) {
      if (amount === void 0) {
        amount = 0.1;
      }
      return colord_(adjustLightness(this.rgba, -amount, options?.relative));
    };
    ColordConstructor.prototype.rotate = function (degrees) {
      if (degrees === void 0) {
        degrees = 15;
      }
      return this.hue(findValidColor(this.rgba).h + degrees);
    };
    ColordConstructor.prototype.alpha = function (alpha) {
      return typeof alpha == "number"
        ? colord_({ r: (rgba = this.rgba).r, g: rgba.g, b: rgba.b, a: alpha })
        : colordClamp(this.rgba.a);
      var rgba;
    };
    ColordConstructor.prototype.hue = function (hue) {
      var hsla = findValidColor(this.rgba);
      return typeof hue == "number" ? colord_({ h: hue, s: hsla.s, l: hsla.l, a: hsla.a }) : roundRgba(hsla.h);
    };
    ColordConstructor.prototype.isEqual = function (other) {
      return this.toHex() === colord_(other).toHex();
    };
    return ColordConstructor;
  })();
  colord_ = __name(function (input) {
    return input instanceof Colord_ ? input : new Colord_(input);
  }, "q");
  installedPlugins = [];
  extendColordPlugins = __name(function (plugins) {
    plugins.forEach(function (rounded) {
      var plugin = typeof rounded == "function" ? rounded : rounded.default;
      if (installedPlugins.indexOf(plugin) < 0) {
        plugin(Colord_, Colord);
        installedPlugins.push(plugin);
      }
    });
  }, "D");
});
