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
    set value(e) {
      if (e instanceof Color) {
        this._value = this._cloneSource(e._value);
        this._int = e._int;
        this._components.set(e._components);
      } else {
        if (e === null) throw new Error("Cannot set Color#value to null");
        if (this._value === null || !this._isSourceEqual(this._value, e)) {
          this._value = this._cloneSource(e);
          this._normalize(this._value);
        }
      }
    }
    get value() {
      return this._value;
    }
    _cloneSource(e) {
      return typeof e == "string" || typeof e == "number" || e instanceof Number || e === null
        ? e
        : Array.isArray(e) || ArrayBuffer.isView(e)
          ? e.slice(0)
          : typeof e == "object" && e !== null
            ? { ...e }
            : e;
    }
    _isSourceEqual(e, t) {
      let r = typeof e;
      if (r !== typeof t) return false;
      if (r === "number" || r === "string" || e instanceof Number) return e === t;
      if ((Array.isArray(e) && Array.isArray(t)) || (ArrayBuffer.isView(e) && ArrayBuffer.isView(t)))
        return e.length !== t.length ? false : e.every((s, o) => s === t[o]);
      if (e !== null && t !== null) {
        let s = Object.keys(e);
        let o = Object.keys(t);
        return s.length !== o.length ? false : s.every((d) => e[d] === t[d]);
      }
      return e === t;
    }
    toRgba() {
      let [components, components2, components3, a] = this._components;
      return { r: components, g: components2, b: components3, a };
    }
    toRgb() {
      let [components, components2, components3] = this._components;
      return { r: components, g: components2, b: components3 };
    }
    toRgbaString() {
      let [e, t, r] = this.toUint8RgbArray();
      return `rgba(${e},${t},${r},${this.alpha})`;
    }
    toUint8RgbArray(e) {
      let [components, components2, components3] = this._components;
      if (!this._arrayRgb) {
        this._arrayRgb = [];
      }
      if (!e) {
        e = this._arrayRgb;
      }
      e[0] = Math.round(components * 255);
      e[1] = Math.round(components2 * 255);
      e[2] = Math.round(components3 * 255);
      return e;
    }
    toArray(e) {
      if (!this._arrayRgba) {
        this._arrayRgba = [];
      }
      if (!e) {
        e = this._arrayRgba;
      }
      let [components, components2, components3, s] = this._components;
      e[0] = components;
      e[1] = components2;
      e[2] = components3;
      e[3] = s;
      return e;
    }
    toRgbArray(e) {
      if (!this._arrayRgb) {
        this._arrayRgb = [];
      }
      if (!e) {
        e = this._arrayRgb;
      }
      let [components, components2, components3] = this._components;
      e[0] = components;
      e[1] = components2;
      e[2] = components3;
      return e;
    }
    toNumber() {
      return this._int;
    }
    toBgrNumber() {
      let [e, t, r] = this.toUint8RgbArray();
      return (r << 16) + (t << 8) + e;
    }
    toLittleEndianNumber() {
      let int = this._int;
      return (int >> 16) + (int & 65280) + ((int & 255) << 16);
    }
    multiply(e) {
      let [components, components2, components3, s] = Color._temp.setValue(e)._components;
      this._components[0] *= components;
      this._components[1] *= components2;
      this._components[2] *= components3;
      this._components[3] *= s;
      this._refreshInt();
      this._value = null;
      return this;
    }
    premultiply(e, t = true) {
      if (t) {
        this._components[0] *= e;
        this._components[1] *= e;
        this._components[2] *= e;
      }
      this._components[3] = e;
      this._refreshInt();
      this._value = null;
      return this;
    }
    toPremultiplied(e, t = true) {
      if (e === 1) return (255 << 24) + this._int;
      if (e === 0) return t ? 0 : this._int;
      let r = (this._int >> 16) & 255;
      let a = (this._int >> 8) & 255;
      let s = this._int & 255;
      if (t) {
        r = (r * e + 0.5) | 0;
        a = (a * e + 0.5) | 0;
        s = (s * e + 0.5) | 0;
      }
      return ((e * 255) << 24) + (r << 16) + (a << 8) + s;
    }
    toHex() {
      let e = this._int.toString(16);
      return `#${"000000".substring(0, 6 - e.length) + e}`;
    }
    toHexa() {
      let t = Math.round(this._components[3] * 255).toString(16);
      return this.toHex() + "00".substring(0, 2 - t.length) + t;
    }
    setAlpha(e) {
      this._components[3] = this._clamp(e);
      this._value = null;
      return this;
    }
    _normalize(e) {
      let t;
      let r;
      let a;
      let s;
      if ((typeof e == "number" || e instanceof Number) && e >= 0 && e <= 16777215) {
        let o = e;
        t = ((o >> 16) & 255) / 255;
        r = ((o >> 8) & 255) / 255;
        a = (o & 255) / 255;
        s = 1;
      } else if ((Array.isArray(e) || e instanceof Float32Array) && e.length >= 3 && e.length <= 4) {
        e = this._clamp(e);
        [t, r, a, s = 1] = e;
      } else if ((e instanceof Uint8Array || e instanceof Uint8ClampedArray) && e.length >= 3 && e.length <= 4) {
        e = this._clamp(e, 0, 255);
        [t, r, a, s = 255] = e;
        t /= 255;
        r /= 255;
        a /= 255;
        s /= 255;
      } else if (typeof e == "string" || typeof e == "object") {
        if (typeof e == "string") {
          let d = Color.HEX_PATTERN.exec(e);
          if (d) {
            e = `#${d[2]}`;
          }
        }
        let o = colord(e);
        if (o.isValid()) {
          ({ r: t, g: r, b: a, a: s } = o.rgba);
          t /= 255;
          r /= 255;
          a /= 255;
        }
      }
      if (t !== void 0) {
        this._components[0] = t;
        this._components[1] = r;
        this._components[2] = a;
        this._components[3] = s;
        this._refreshInt();
      } else throw new Error(`Unable to convert color ${e}`);
    }
    _refreshInt() {
      this._clamp(this._components);
      let [components, components2, components3] = this._components;
      this._int = ((components * 255) << 16) + ((components2 * 255) << 8) + ((components3 * 255) | 0);
    }
    _clamp(e, t = 0, r = 1) {
      return typeof e == "number"
        ? Math.min(Math.max(e, t), r)
        : (e.forEach((a, s) => {
            e[s] = Math.min(Math.max(a, t), r);
          }),
          e);
    }
    static isColorLike(e) {
      return (
        typeof e == "number" ||
        typeof e == "string" ||
        e instanceof Number ||
        e instanceof Color ||
        Array.isArray(e) ||
        e instanceof Uint8Array ||
        e instanceof Uint8ClampedArray ||
        e instanceof Float32Array ||
        (e.r !== void 0 && e.g !== void 0 && e.b !== void 0) ||
        (e.r !== void 0 && e.g !== void 0 && e.b !== void 0 && e.a !== void 0) ||
        (e.h !== void 0 && e.s !== void 0 && e.l !== void 0) ||
        (e.h !== void 0 && e.s !== void 0 && e.l !== void 0 && e.a !== void 0) ||
        (e.h !== void 0 && e.s !== void 0 && e.v !== void 0) ||
        (e.h !== void 0 && e.s !== void 0 && e.v !== void 0 && e.a !== void 0)
      );
    }
  };
  Color.shared = new Color();
  Color._temp = new Color();
  Color.HEX_PATTERN = /^(#|0x)?(([a-f0-9]{3}){1,2}([a-f0-9]{2})?)$/i;
  ___a = Color;
});
