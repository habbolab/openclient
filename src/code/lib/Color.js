var Color;
var ___a;
var initColor = __esm(() => {
  "use strict";

  initColord();
  initNamesPlugin();
  extendColord([namesPlugin]);
  Color = class Color {
    static {
      __name(this, "_Color");
    }
    constructor(value = 16777215) {
      this._value = null;
      this._components = new Float32Array(4);
      this._components.fill(1);
      this._int = 16777215;
      this.value = value;
    }
    get red() {
      return this._components[0];
    }
    get green() {
      return this._components[1];
    }
    get blue() {
      return this._components[2];
    }
    get alpha() {
      return this._components[3];
    }
    setValue(value) {
      this.value = value;
      return this;
    }
    set value(value) {
      if (value instanceof Color) {
        this._value = this._cloneSource(value._value);
        this._int = value._int;
        this._components.set(value._components);
      } else {
        if (value === null) throw new Error("Cannot set Color#value to null");
        if (this._value === null || !this._isSourceEqual(this._value, value)) {
          this._value = this._cloneSource(value);
          this._normalize(this._value);
        }
      }
    }
    get value() {
      return this._value;
    }
    _cloneSource(value) {
      return typeof value == "string" || typeof value == "number" || value instanceof Number || value === null
        ? value
        : Array.isArray(value) || ArrayBuffer.isView(value)
          ? value.slice(0)
          : typeof value == "object" && value !== null
            ? { ...value }
            : value;
    }
    _isSourceEqual(sourceA, sourceB) {
      let type = typeof sourceA;
      if (type !== typeof sourceB) return false;
      if (type === "number" || type === "string" || sourceA instanceof Number) return sourceA === sourceB;
      if (
        (Array.isArray(sourceA) && Array.isArray(sourceB)) ||
        (ArrayBuffer.isView(sourceA) && ArrayBuffer.isView(sourceB))
      )
        return sourceA.length !== sourceB.length ? false : sourceA.every((itemA, index) => itemA === sourceB[index]);
      if (sourceA !== null && sourceB !== null) {
        let keysA = Object.keys(sourceA);
        let keysB = Object.keys(sourceB);
        return keysA.length !== keysB.length ? false : keysA.every((key) => sourceA[key] === sourceB[key]);
      }
      return sourceA === sourceB;
    }
    toRgba() {
      let [components, components2, components3, alpha] = this._components;
      return { r: components, g: components2, b: components3, a: alpha };
    }
    toRgb() {
      let [components, components2, components3] = this._components;
      return { r: components, g: components2, b: components3 };
    }
    toRgbaString() {
      let [red, green, blue] = this.toUint8RgbArray();
      return `rgba(${red},${green},${blue},${this.alpha})`;
    }
    toUint8RgbArray(out) {
      let [components, components2, components3] = this._components;
      if (!this._arrayRgb) {
        this._arrayRgb = [];
      }
      if (!out) {
        out = this._arrayRgb;
      }
      out[0] = Math.round(components * 255);
      out[1] = Math.round(components2 * 255);
      out[2] = Math.round(components3 * 255);
      return out;
    }
    toArray(out) {
      if (!this._arrayRgba) {
        this._arrayRgba = [];
      }
      if (!out) {
        out = this._arrayRgba;
      }
      let [components, components2, components3, alpha] = this._components;
      out[0] = components;
      out[1] = components2;
      out[2] = components3;
      out[3] = alpha;
      return out;
    }
    toRgbArray(out) {
      if (!this._arrayRgb) {
        this._arrayRgb = [];
      }
      if (!out) {
        out = this._arrayRgb;
      }
      let [components, components2, components3] = this._components;
      out[0] = components;
      out[1] = components2;
      out[2] = components3;
      return out;
    }
    toNumber() {
      return this._int;
    }
    toBgrNumber() {
      let [red, green, blue] = this.toUint8RgbArray();
      return (blue << 16) + (green << 8) + red;
    }
    toLittleEndianNumber() {
      let int = this._int;
      return (int >> 16) + (int & 65280) + ((int & 255) << 16);
    }
    multiply(value) {
      let [components, components2, components3, alpha] = Color._temp.setValue(value)._components;
      this._components[0] *= components;
      this._components[1] *= components2;
      this._components[2] *= components3;
      this._components[3] *= alpha;
      this._refreshInt();
      this._value = null;
      return this;
    }
    premultiply(alpha, applyToRgb = true) {
      if (applyToRgb) {
        this._components[0] *= alpha;
        this._components[1] *= alpha;
        this._components[2] *= alpha;
      }
      this._components[3] = alpha;
      this._refreshInt();
      this._value = null;
      return this;
    }
    toPremultiplied(alpha, applyToRgb = true) {
      if (alpha === 1) return (255 << 24) + this._int;
      if (alpha === 0) return applyToRgb ? 0 : this._int;
      let red = (this._int >> 16) & 255;
      let green = (this._int >> 8) & 255;
      let blue = this._int & 255;
      if (applyToRgb) {
        red = (red * alpha + 0.5) | 0;
        green = (green * alpha + 0.5) | 0;
        blue = (blue * alpha + 0.5) | 0;
      }
      return ((alpha * 255) << 24) + (red << 16) + (green << 8) + blue;
    }
    toHex() {
      let hex = this._int.toString(16);
      return `#${"000000".substring(0, 6 - hex.length) + hex}`;
    }
    toHexa() {
      let alphaHex = Math.round(this._components[3] * 255).toString(16);
      return this.toHex() + "00".substring(0, 2 - alphaHex.length) + alphaHex;
    }
    setAlpha(alpha) {
      this._components[3] = this._clamp(alpha);
      this._value = null;
      return this;
    }
    _normalize(value) {
      let red;
      let green;
      let blue;
      let alpha;
      if ((typeof value == "number" || value instanceof Number) && value >= 0 && value <= 16777215) {
        let o = value;
        red = ((o >> 16) & 255) / 255;
        green = ((o >> 8) & 255) / 255;
        blue = (o & 255) / 255;
        alpha = 1;
      } else if ((Array.isArray(value) || value instanceof Float32Array) && value.length >= 3 && value.length <= 4) {
        value = this._clamp(value);
        [red, green, blue, alpha = 1] = value;
      } else if (
        (value instanceof Uint8Array || value instanceof Uint8ClampedArray) &&
        value.length >= 3 &&
        value.length <= 4
      ) {
        value = this._clamp(value, 0, 255);
        [red, green, blue, alpha = 255] = value;
        red /= 255;
        green /= 255;
        blue /= 255;
        alpha /= 255;
      } else if (typeof value == "string" || typeof value == "object") {
        if (typeof value == "string") {
          let match = Color.HEX_PATTERN.exec(value);
          if (match) {
            value = `#${match[2]}`;
          }
        }
        let o = colord(value);
        if (o.isValid()) {
          ({ r: red, g: green, b: blue, a: alpha } = o.rgba);
          red /= 255;
          green /= 255;
          blue /= 255;
        }
      }
      if (red !== void 0) {
        this._components[0] = red;
        this._components[1] = green;
        this._components[2] = blue;
        this._components[3] = alpha;
        this._refreshInt();
      } else throw new Error(`Unable to convert color ${value}`);
    }
    _refreshInt() {
      this._clamp(this._components);
      let [components, components2, components3] = this._components;
      this._int = ((components * 255) << 16) + ((components2 * 255) << 8) + ((components3 * 255) | 0);
    }
    _clamp(value, min = 0, max = 1) {
      return typeof value == "number"
        ? Math.min(Math.max(value, min), max)
        : (value.forEach((item, index) => {
            value[index] = Math.min(Math.max(item, min), max);
          }),
          value);
    }
    static isColorLike(value) {
      return (
        typeof value == "number" ||
        typeof value == "string" ||
        value instanceof Number ||
        value instanceof Color ||
        Array.isArray(value) ||
        value instanceof Uint8Array ||
        value instanceof Uint8ClampedArray ||
        value instanceof Float32Array ||
        (value.r !== void 0 && value.g !== void 0 && value.b !== void 0) ||
        (value.r !== void 0 && value.g !== void 0 && value.b !== void 0 && value.a !== void 0) ||
        (value.h !== void 0 && value.s !== void 0 && value.l !== void 0) ||
        (value.h !== void 0 && value.s !== void 0 && value.l !== void 0 && value.a !== void 0) ||
        (value.h !== void 0 && value.s !== void 0 && value.v !== void 0) ||
        (value.h !== void 0 && value.s !== void 0 && value.v !== void 0 && value.a !== void 0)
      );
    }
  };
  Color.shared = new Color();
  Color._temp = new Color();
  Color.HEX_PATTERN = /^(#|0x)?(([a-f0-9]{3}){1,2}([a-f0-9]{2})?)$/i;
  ___a = Color;
});
