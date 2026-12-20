var ShapeSkinRenderer = class ShapeSkinRenderer extends SkinRenderer {
  static {
    __name(this, "ShapeSkinRenderer");
  }
  static SHAPE = new Shape();
  static alphaFromColor(e) {
    let t = (e >>> 24) & 255;
    return t === 0 ? 1 : t / 255;
  }
  static cornerRadius(e, t, r) {
    return Number.isNaN(e) || Number.isNaN(t) || Number.isNaN(r) || e <= 0 || t <= 0 || r <= 0
      ? 0
      : Math.trunc(Math.min(Math.round(e), Math.floor(t / 2), Math.floor(r / 2)));
  }
  static snap(e) {
    return Number.isNaN(e) ? 0 : Math.trunc(Math.round(e));
  }
  static snappedThickness(e) {
    return Number.isNaN(e) || e <= 0 ? 0 : Math.trunc(Math.max(1, Math.round(e)));
  }
  static roundRectInset(e, t, r, a) {
    let s = e < t + a ? t + a - e - 0.5 : e >= r - a ? e + 0.5 - (r - a) : 0;
    return s <= 0 ? 0 : Math.ceil(a - Math.sqrt(a * a - s * s) - 0.5) | 0;
  }
  static argbFromColor(e) {
    let t = (e >>> 24) & 255;
    return (((t === 0 ? 255 : t) << 24) | (e & 16777215)) >>> 0;
  }
  static blendPixel(bitmapData, t, r, a, s) {
    if (s <= 0) return;
    s = Math.min(1, s);
    let o = (a >>> 24) & 255;
    let d = ((o === 0 ? 255 : o) / 255) * s;
    if (d >= 1) {
      bitmapData.setPixel32(t, r, (4278190080 | (a & 16777215)) >>> 0);
      return;
    }
    let c = bitmapData.getPixel32(t, r) >>> 0;
    let f = ((c >>> 24) & 255) / 255;
    let l = d + f * (1 - d);
    if (l <= 0) {
      bitmapData.setPixel32(t, r, 0);
      return;
    }
    let b = Math.min(255, Math.round((((a >>> 16) & 255) * d + ((c >>> 16) & 255) * f * (1 - d)) / l));
    let _ = Math.min(255, Math.round((((a >>> 8) & 255) * d + ((c >>> 8) & 255) * f * (1 - d)) / l));
    let u = Math.min(255, Math.round(((a & 255) * d + (c & 255) * f * (1 - d)) / l));
    let p = Math.min(255, Math.round(l * 255));
    bitmapData.setPixel32(t, r, ((p << 24) | (b << 16) | (_ << 8) | u) >>> 0);
  }
  static fillPixelRect(bitmapData, t, r, a, s, o) {
    t = Math.trunc(Math.max(0, t));
    r = Math.trunc(Math.max(0, r));
    a = Math.trunc(Math.min(bitmapData.width, a));
    s = Math.trunc(Math.min(bitmapData.height, s));
    if (a > t && s > r) {
      bitmapData.fillRect(new FlashRectangle(t, r, a - t, s - r), this.argbFromColor(o));
    }
  }
  static drawRectFill(bitmapData, t, r, a, s, o) {
    this.fillPixelRect(bitmapData, this.snap(t), this.snap(r), this.snap(t + a), this.snap(r + s), o);
  }
  static blendPixelRect(bitmapData, t, r, a, s, o) {
    let d = (o >>> 24) & 255;
    if (d === 0 || d === 255) {
      this.fillPixelRect(bitmapData, t, r, a, s, o);
      return;
    }
    t = Math.max(0, t) | 0;
    r = Math.max(0, r) | 0;
    a = Math.min(bitmapData.width, a) | 0;
    s = Math.min(bitmapData.height, s) | 0;
    for (let i = r; i < s; i++) for (let j = t; j < a; j++) this.blendPixel(bitmapData, j, i, o, 1);
  }
  static drawRectStroke(bitmapData, t, r, a, s, o, d) {
    let c = this.snap(t);
    let f = this.snap(r);
    let l = this.snap(t + a);
    let b = this.snap(r + s);
    let _ = this.snappedThickness(o);
    if (_ <= 0 || l <= c || b <= f) return;
    let u = Math.min(c + _, l) | 0;
    let p = Math.max(u, l - _) | 0;
    let m = Math.min(f + _, b) | 0;
    let v = Math.max(m, b - _) | 0;
    this.blendPixelRect(bitmapData, c, f, l, m, d);
    this.blendPixelRect(bitmapData, c, v, l, b, d);
    this.blendPixelRect(bitmapData, c, m, u, v, d);
    this.blendPixelRect(bitmapData, p, m, l, v, d);
  }
  static drawRectStrokeSides(bitmapData, t, r, a, s, o, d, c, f, l, b) {
    let _ = this.snap(t);
    let u = this.snap(r);
    let p = this.snap(t + a);
    let m = this.snap(r + s);
    let v = this.snappedThickness(o);
    if (!(v <= 0 || p <= _ || m <= u)) {
      if (c) {
        this.fillPixelRect(bitmapData, _, u, p, u + v, d);
      }
      if (f) {
        this.fillPixelRect(bitmapData, p - v, u, p, m, d);
      }
      if (l) {
        this.fillPixelRect(bitmapData, _, m - v, p, m, d);
      }
      if (b) {
        this.fillPixelRect(bitmapData, _, u, _ + v, m, d);
      }
    }
  }
  static drawRoundRectFill(bitmapData, t, r, a, s, o, d) {
    let c = this.snap(t);
    let f = this.snap(r);
    let l = this.snap(t + a);
    let b = this.snap(r + s);
    let _ = this.cornerRadius(o, l - c, b - f);
    let u = Math.max(0, f) | 0;
    let p = Math.min(bitmapData.height, b) | 0;
    if (!(l <= c || b <= f))
      for (let i = u, v; i < p; i = v) {
        let w = this.roundRectInset(i, f, b, _);
        v = i >= f + _ && i < b - _ ? Math.min(p, b - _) | 0 : i + 1;
        this.fillPixelRect(bitmapData, c + w, i, l - w, v, d);
      }
  }
  static drawRoundRectStroke(bitmapData, t, r, a, s, o, d, c) {
    let f = this.snap(t);
    let l = this.snap(r);
    let b = this.snap(t + a);
    let _ = this.snap(r + s);
    let u = this.snappedThickness(d);
    let p = this.cornerRadius(o, b - f, _ - l);
    let m = f + u;
    let v = l + u;
    let w = b - u;
    let I = _ - u;
    let C = this.cornerRadius(Math.max(0, o - u), w - m, I - v);
    if (bitmapData == null || u <= 0 || b <= f || _ <= l) return;
    if (p === 0) {
      this.drawRectStroke(bitmapData, t, r, a, s, u, c);
      return;
    }
    let W = Math.max(0, l) | 0;
    let T = Math.min(bitmapData.height, _) | 0;
    let k = Math.max(l + p, v + C) | 0;
    let S = Math.min(_ - p, I - C) | 0;
    for (let i = W, z; i < T; i = z) {
      let X = this.roundRectInset(i, l, _, p);
      let Y = f + X;
      let te = b - X;
      z = i >= k && i < S ? Math.min(T, S) | 0 : i + 1;
      if (m < w && i >= v && i < I) {
        let J = this.roundRectInset(i, v, I, C);
        this.blendPixelRect(bitmapData, Y, i, Math.min(te, m + J) | 0, z, c);
        this.blendPixelRect(bitmapData, Math.max(Y, w - J) | 0, i, te, z, c);
      } else this.blendPixelRect(bitmapData, Y, i, te, z, c);
    }
  }
  static rhombusContainsPixel(e, t, r, a, s, o) {
    let d = s - r;
    let c = o - a;
    return e < r || t < a || e >= s || t >= o || d <= 0 || c <= 0
      ? false
      : Math.abs(e - r + 0.5 - d / 2) / (d / 2) + Math.abs(t - a + 0.5 - c / 2) / (c / 2) <= 1;
  }
  static drawRhombus(e, t, r, a, s, o, d) {
    let c = this.snap(t);
    let f = this.snap(r);
    let l = this.snap(t + a);
    let b = this.snap(r + s);
    let _ = this.snappedThickness(o);
    for (let i = Math.max(0, f); i < Math.min(e.height, b); i++)
      for (let j = Math.max(0, c); j < Math.min(e.width, l); j++) {
        let m = this.rhombusContainsPixel(j, i, c, f, l, b);
        let v = _ > 0 && this.rhombusContainsPixel(j, i, c + _, f + _, l - _, b - _);
        if (m && (_ === 0 || !v)) {
          this.blendPixel(e, j, i, d, 1);
        }
      }
  }
  draw(windowModel, bitmapData, r, a, s) {
    if (!(windowModel instanceof ShapeController) || r.width <= 0 || r.height <= 0) return;
    let o = ShapeSkinRenderer.snappedThickness(windowModel.strokeThickness);
    let d =
      windowModel.strokeHsvShade !== 0
        ? HsvLayerColor.deriveColor(windowModel.color, windowModel.strokeHsvShade)
        : windowModel.strokeColor;
    let graphics = ShapeSkinRenderer.SHAPE.graphics;
    switch ((bitmapData.fillRect(r, 0), windowModel.shape)) {
      case ShapeController.SHAPE_ROUND_RECTANGLE:
        ShapeSkinRenderer.drawRoundRectFill(
          bitmapData,
          r.x,
          r.y,
          r.width,
          r.height,
          windowModel.radius,
          windowModel.color,
        );
        if (o > 0) {
          ShapeSkinRenderer.drawRoundRectStroke(bitmapData, r.x, r.y, r.width, r.height, windowModel.radius, o, d);
        }
        return;
      case ShapeController.SHAPE_RECTANGLE:
        ShapeSkinRenderer.drawRectFill(bitmapData, r.x, r.y, r.width, r.height, windowModel.color);
        if (o > 0) {
          ShapeSkinRenderer.drawRectStroke(bitmapData, r.x, r.y, r.width, r.height, o, d);
        }
        return;
      case ShapeController.SHAPE_RHOMBUS:
        ShapeSkinRenderer.drawRhombus(bitmapData, r.x, r.y, r.width, r.height, 0, windowModel.color);
        if (o > 0) {
          ShapeSkinRenderer.drawRhombus(bitmapData, r.x, r.y, r.width, r.height, o, d);
        }
        return;
    }
    graphics.clear();
    graphics.beginFill(windowModel.color & 16777215, ShapeSkinRenderer.alphaFromColor(windowModel.color));
    if (o > 0) {
      graphics.lineStyle(o, d & 16777215, ShapeSkinRenderer.alphaFromColor(d));
    }
    if (windowModel.shape === ShapeController.SHAPE_ELLIPSE) {
      graphics.drawEllipse(r.x + o / 2, r.y + o / 2, Math.max(0, r.width - o), Math.max(0, r.height - o));
    } else {
      graphics.drawRect(r.x, r.y, r.width, r.height);
    }
    graphics.endFill();
    bitmapData.draw(ShapeSkinRenderer.SHAPE, void 0, null, null, r);
    graphics.clear();
  }
  isStateDrawable(e) {
    return true;
  }
};
