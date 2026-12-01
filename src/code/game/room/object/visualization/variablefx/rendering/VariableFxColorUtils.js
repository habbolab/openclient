var VariableFxColorUtils = class {
  static {
    __name(this, "VariableFxColorUtils");
  }
  static scaleRgbValueInHsv(e, t) {
    let r = this.channelFromRgb(e, 16) / 255;
    let a = this.channelFromRgb(e, 8) / 255;
    let s = this.channelFromRgb(e, 0) / 255;
    let o = Math.max(r, a, s);
    let d = Math.min(r, a, s);
    let c = o - d;
    let f = ((this.resolveHue(r, a, s, o, c) % 360) + 360) % 360;
    let l = o === 0 ? 0 : c / o;
    let b = Math.max(0, Math.min(1, o * t));
    let _ = b * l;
    let u = f / 60;
    let p = _ * (1 - Math.abs((u % 2) - 1));
    let m = b - _;
    let v = this.resolveRgbFromHueSection(u, _, p);
    return this.rgbFromChannels(
      Math.floor((v[0] + m) * 255),
      Math.floor((v[1] + m) * 255),
      Math.floor((v[2] + m) * 255),
    );
  }
  static blendVariableFxPixel(e, t, r, a) {
    let s = (e >>> 24) & 255;
    let o = (e >>> 16) & 255;
    let d = (e >>> 8) & 255;
    let c = e & 255;
    let f = (t >>> 24) & 255;
    let l = (t >>> 16) & 255;
    let b = (t >>> 8) & 255;
    let _ = t & 255;
    let u = (f * this.clampByte(a)) / 255;
    let p = l;
    let m = b;
    let v = _;
    if (u <= 0) return e >>> 0;
    let w = u / 255;
    let I = s / 255;
    let C = w + I * (1 - w);
    if (C <= 0) return 0;
    if (r === BlendMode.MULTIPLY) {
      p = this.multiplyRgb(l, o);
      m = this.multiplyRgb(b, d);
      v = this.multiplyRgb(_, c);
    } else {
      if (r === BlendMode.ADD) {
        p = Math.min(255, l + o);
        m = Math.min(255, b + d);
        v = Math.min(255, _ + c);
      }
    }
    let E = I * (1 - w);
    return (
      ((this.clampByte(Math.round(C * 255)) << 24) |
        (this.clampByte(Math.round((p * w + o * E) / C)) << 16) |
        (this.clampByte(Math.round((m * w + d * E) / C)) << 8) |
        this.clampByte(Math.round((v * w + c * E) / C))) >>>
      0
    );
  }
  static multiplyRgb(e, t) {
    return this.clampByte(Math.round((this.clampByte(e) * this.clampByte(t)) / 255));
  }
  static clampByte(e) {
    return e <= 0 ? 0 : e >= 255 ? 255 : e | 0;
  }
  static channelFromRgb(e, t) {
    return (e >>> t) & 255;
  }
  static rgbFromChannels(e, t, r) {
    return ((this.clampByte(e) << 16) | (this.clampByte(t) << 8) | this.clampByte(r)) >>> 0;
  }
  static resolveHue(e, t, r, a, s) {
    return s === 0 ? 0 : a === e ? 60 * (((t - r) / s) % 6) : a === t ? 60 * ((r - e) / s + 2) : 60 * ((e - t) / s + 4);
  }
  static resolveRgbFromHueSection(e, t, r) {
    return e < 1
      ? [t, r, 0]
      : e < 2
        ? [r, t, 0]
        : e < 3
          ? [0, t, r]
          : e < 4
            ? [0, r, t]
            : e < 5
              ? [r, 0, t]
              : [t, 0, r];
  }
};
