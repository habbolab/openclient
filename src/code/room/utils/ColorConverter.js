var ColorConverter = class ColorConverter {
  static {
    __name(this, "ColorConverter");
  }
  static rgbToHSL(e) {
    let t = ((e >> 16) & 255) / 255;
    let r = ((e >> 8) & 255) / 255;
    let a = (e & 255) / 255;
    let s = Math.max(t, r, a);
    let o = Math.min(t, r, a);
    let d = s - o;
    let c = 0;
    let f = 0;
    let l = 0;
    if (d === 0) {
      c = 0;
    } else {
      if (s === t) {
        c = r > a ? (60 * (r - a)) / d : (60 * (r - a)) / d + 360;
      } else {
        if (s === r) {
          c = (60 * (a - t)) / d + 120;
        } else {
          if (s === a) {
            c = (60 * (t - r)) / d + 240;
          }
        }
      }
    }
    f = 0.5 * (s + o);
    if (d === 0) {
      l = 0;
    } else {
      if (f <= 0.5) {
        l = (d / f) * 0.5;
      } else {
        l = (d / (1 - f)) * 0.5;
      }
    }
    let b = Math.round((c / 360) * 255);
    let _ = Math.round(l * 255);
    let u = Math.round(f * 255);
    return (b << 16) + (_ << 8) + u;
  }
  static hslToRGB(e) {
    let t = ((e >> 16) & 255) / 255;
    let r = ((e >> 8) & 255) / 255;
    let a = (e & 255) / 255;
    let s = 0;
    let o = 0;
    let d = 0;
    if (r > 0) {
      let b = 0;
      if (a < 0.5) {
        b = a * (1 + r);
      } else {
        b = a + r - a * r;
      }
      let _ = 2 * a - b;
      let u = t + 1 / 3;
      let p = t;
      let m = t - 1 / 3;
      if (u < 0) {
        u += 1;
      } else {
        if (u > 1) {
          u -= 1;
        }
      }
      if (p < 0) {
        p += 1;
      } else {
        if (p > 1) {
          p -= 1;
        }
      }
      if (m < 0) {
        m += 1;
      } else {
        if (m > 1) {
          m -= 1;
        }
      }
      if (u * 6 < 1) {
        s = _ + (b - _) * 6 * u;
      } else {
        if (u * 2 < 1) {
          s = b;
        } else {
          if (u * 3 < 2) {
            s = _ + (b - _) * 6 * (2 / 3 - u);
          } else {
            s = _;
          }
        }
      }
      if (p * 6 < 1) {
        o = _ + (b - _) * 6 * p;
      } else {
        if (p * 2 < 1) {
          o = b;
        } else {
          if (p * 3 < 2) {
            o = _ + (b - _) * 6 * (2 / 3 - p);
          } else {
            o = _;
          }
        }
      }
      if (m * 6 < 1) {
        d = _ + (b - _) * 6 * m;
      } else {
        if (m * 2 < 1) {
          d = b;
        } else {
          if (m * 3 < 2) {
            d = _ + (b - _) * 6 * (2 / 3 - m);
          } else {
            d = _;
          }
        }
      }
    } else {
      s = a;
      o = a;
      d = a;
    }
    let c = Math.round(s * 255);
    let f = Math.round(o * 255);
    let l = Math.round(d * 255);
    return (c << 16) + (f << 8) + l;
  }
  static rgb2xyz(e) {
    let t = ((e >> 16) & 255) / 255;
    let r = ((e >> 8) & 255) / 255;
    let a = (e & 255) / 255;
    t = t > 0.04045 ? Math.pow((t + 0.055) / 1.055, 2.4) : t / 12.92;
    r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
    a = a > 0.04045 ? Math.pow((a + 0.055) / 1.055, 2.4) : a / 12.92;
    t *= 100;
    r *= 100;
    a *= 100;
    return new Vector3d(
      t * 0.4124 + r * 0.3576 + a * 0.1805,
      t * 0.2126 + r * 0.7152 + a * 0.0722,
      t * 0.0193 + r * 0.1192 + a * 0.9505,
    );
  }
  static xyz2CieLab(vector3d) {
    let t = vector3d.x / 95.047;
    let r = vector3d.y / 100;
    let a = vector3d.z / 108.883;
    t = t > 0.008856 ? Math.pow(t, 1 / 3) : 7.787 * t + 16 / 116;
    r = r > 0.008856 ? Math.pow(r, 1 / 3) : 7.787 * r + 16 / 116;
    a = a > 0.008856 ? Math.pow(a, 1 / 3) : 7.787 * a + 16 / 116;
    return new Vector3d(116 * r - 16, 500 * (t - r), 200 * (r - a));
  }
  static rgb2CieLab(e) {
    return ColorConverter.xyz2CieLab(ColorConverter.rgb2xyz(e));
  }
  static hexToUint(e) {
    return Number.parseInt(e.replace(/^#/, ""), 16) >>> 0;
  }
};
