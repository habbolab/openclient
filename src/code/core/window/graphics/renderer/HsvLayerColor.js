var HsvLayerColor = class {
  static {
    __name(this, "HsvLayerColor");
  }
  static configureTransform(colorTransform, t, r) {
    let a = this.deriveColor(t, r);
    colorTransform.redMultiplier = ((a & 16711680) >> 16) / 255;
    colorTransform.greenMultiplier = ((a & 65280) >> 8) / 255;
    colorTransform.blueMultiplier = (a & 255) / 255;
    colorTransform.alphaMultiplier = 1;
    colorTransform.redOffset = 0;
    colorTransform.greenOffset = 0;
    colorTransform.blueOffset = 0;
    colorTransform.alphaOffset = 0;
  }
  static deriveColor(e, t) {
    if (Number.isNaN(t)) {
      t = 0;
    }
    let r = ((e & 16711680) >> 16) / 255;
    let a = ((e & 65280) >> 8) / 255;
    let s = (e & 255) / 255;
    let o = this.rgbToHsv(r, a, s);
    if (o.s === 0) {
      o.s = 0;
      o.v -= t;
    } else {
      o.s = this.clamp01(o.s + t);
      o.v = this.clamp01(o.v - t / 2);
    }
    return this.hsvToRgb(o.h, o.s, o.v);
  }
  static rgbToHsv(e, t, r) {
    let a = Math.max(e, t, r);
    let s = Math.min(e, t, r);
    let o = a - s;
    let d = 0;
    let c = a === 0 ? 0 : o / a;
    if (o !== 0) {
      if (a === e) {
        d = (t - r) / o;
        if (t < r) {
          d += 6;
        }
      } else {
        if (a === t) {
          d = (r - e) / o + 2;
        } else {
          d = (e - t) / o + 4;
        }
      }
      d /= 6;
    }
    return { h: d, s: c, v: a };
  }
  static hsvToRgb(e, t, r) {
    e -= Math.floor(e);
    if (t === 0) return this.toColor(r, r, r);
    let a = e * 6;
    let s = Math.trunc(Math.floor(a));
    let o = a - s;
    let d = r * (1 - t);
    let c = r * (1 - t * o);
    let f = r * (1 - t * (1 - o));
    switch (s % 6) {
      case 0:
        return this.toColor(r, f, d);
      case 1:
        return this.toColor(c, r, d);
      case 2:
        return this.toColor(d, r, f);
      case 3:
        return this.toColor(d, c, r);
      case 4:
        return this.toColor(f, d, r);
      default:
        return this.toColor(r, d, c);
    }
  }
  static toColor(e, t, r) {
    return ((this.toByte(e) << 16) | (this.toByte(t) << 8) | this.toByte(r)) >>> 0;
  }
  static toByte(e) {
    return Math.round(this.clamp01(e) * 255) >>> 0;
  }
  static clamp01(e) {
    return Number.isNaN(e) || e < 0 ? 0 : e > 1 ? 1 : e;
  }
};
