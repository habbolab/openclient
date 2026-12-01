var TextVerticalCalibration = class TextVerticalCalibration {
  static {
    __name(this, "TextVerticalCalibration");
  }
  static LOG_CALIBRATION = true;
  static MAX_EXPLORATION_FACTOR = 1.2;
  static SEARCH_SAMPLES = 12;
  static SEARCH_PASSES = 4;
  static STRONG_INK_THRESHOLD = 8;
  static WEAK_INK_THRESHOLD = 4;
  static PROBE_GLYPH = "o";
  static MIN_PROBE_PADDING_X = 8;
  static MIN_PROBE_PADDING_Y = 16;
  static _measureCanvas = createCanvasSurface(1, 1);
  static _measureContext = getCanvasContext2d(TextVerticalCalibration._measureCanvas);
  _scaleYByKey = new Map();
  _baselineShiftByKey = new Map();
  clear() {
    this._scaleYByKey.clear();
    this._baselineShiftByKey.clear();
  }
  getCacheKey(e) {
    return [e.fontFamily, e.fontSize, e.bold ? "bold" : "normal"].join("|");
  }
  getCalibratedScaleY(e) {
    let t = this.getCacheKey(e);
    let r = this._scaleYByKey.get(t);
    if (r != null) return r;
    let a = TextVerticalCalibration.inverseScale(e.textRenderScale);
    let s = this.probeScaleY(e, a, 0);
    this.storeBaselineShift(t, e, s);
    return this.searchScaleY(t, a, (o) =>
      TextVerticalCalibration.roundScaleKey(o) === TextVerticalCalibration.roundScaleKey(a)
        ? s
        : this.probeScaleY(e, o),
    );
  }
  getBaselineShift(e) {
    let t = this.getCacheKey(e);
    let r = this._baselineShiftByKey.get(t);
    if (r != null) return r;
    let a = this.computeBaselineShift(
      e,
      this.probeScaleY(e, TextVerticalCalibration.inverseScale(e.textRenderScale), 0),
    );
    this._baselineShiftByKey.set(t, a);
    return a;
  }
  searchScaleY(e, t, r) {
    let a = this._scaleYByKey.get(e);
    if (a != null) return a;
    let s = Math.max(Number.EPSILON, t);
    let o = new Map();
    let d = __name((u) => {
      let p = TextVerticalCalibration.roundScaleKey(u);
      let m = o.get(p);
      if (m === void 0) {
        m = r(u);
        o.set(p, m);
      }
      return m;
    }, "measureAtScale");
    let c = d(s);
    let f = TextVerticalCalibration.maxExplorationScaleY(c, s);
    let l = TextVerticalCalibration.searchBestScale(s, f, d, (u) => u.topEdgeEnergy);
    let b = TextVerticalCalibration.searchBestScale(s, f, d, (u) => u.bottomEdgeEnergy);
    let _ = TextVerticalCalibration.averageWinners(l, b, s);
    this._scaleYByKey.set(e, _);
    this.logCalibration(e, _, false, {
      baseScaleY: s,
      maximumExplorationScaleY: f,
      topWinnerScaleY: l,
      bottomWinnerScaleY: b,
    });
    return _;
  }
  createDownscaleTransform(e, t, r, a) {
    let s = Math.max(1, r);
    let o = 1 / s;
    let d = TextVerticalCalibration.positiveDifference(e, t);
    return { scaleX: o, scaleY: a, offsetY: TextVerticalCalibration.computeProbeOffsetY(d, s, a) };
  }
  static analyzeProbeImage(e) {
    let t = TextVerticalCalibration.findBottomInkRow(e);
    if (t < 0) return null;
    let r = TextVerticalCalibration.findStrongestRowSpan(e, t, TextVerticalCalibration.STRONG_INK_THRESHOLD);
    if (r == null) return null;
    let a = Math.trunc((r.start + r.end) / 2);
    let s = TextVerticalCalibration.scanColumnForInk(
      e,
      a,
      e.height - 1,
      -1,
      TextVerticalCalibration.STRONG_INK_THRESHOLD,
    );
    let o = TextVerticalCalibration.scanColumnForInk(e, a, 0, 1, TextVerticalCalibration.WEAK_INK_THRESHOLD);
    if (s < 0 || o < 0 || o >= s) return null;
    let d = Math.floor((s - o + 1) / 2);
    if (d <= 0) return null;
    let c = o + d - 1;
    let f = s - d + 1;
    let l = (c + f) / 2;
    let b = 0;
    let _ = 0;
    for (let m = 0; m < d; m++) {
      let v = TextVerticalCalibration.luminanceAt(e, a, o + m);
      let w = TextVerticalCalibration.luminanceAt(e, a, s - m);
      b += v * v;
      _ += w * w;
    }
    let u = b / d;
    let p = _ / d;
    return {
      probeColumn: a,
      topY: o,
      bottomY: s,
      inkCenterY: l,
      edgeRows: d,
      topEdgeEnergy: u,
      bottomEdgeEnergy: p,
      score: -((u + p) / 2),
    };
  }
  static positiveDifference(e, t) {
    let r = Math.max(0, e);
    let a = Math.max(0, t);
    return Math.max(0, r - a);
  }
  static computeProbeOffsetY(e, t, r) {
    let a = Math.max(1, t);
    let s = Math.max(0, (e * a) / a);
    return s - s * a * r;
  }
  static inverseScale(e) {
    return 1 / Math.max(1, e);
  }
  static maxExplorationScaleY(e, t) {
    let r = e == null ? 0 : Math.max(0, e.bottomY - e.topY + 1);
    let a = Math.max(Number.EPSILON, t);
    return r <= 0 ? a * TextVerticalCalibration.MAX_EXPLORATION_FACTOR : a * ((r + 1) / r);
  }
  probeScaleY(e, t, r = null) {
    let a = this.renderProbeImage(e, t, r);
    return a == null ? null : TextVerticalCalibration.analyzeProbeImage(a);
  }
  renderProbeImage(e, t, r) {
    let a = TextVerticalCalibration.measureProbeGlyph(e.font);
    let s = TextVerticalCalibration.probePaddingX(e.fontSize);
    let o = TextVerticalCalibration.probePaddingY(e.fontSize);
    let d = Math.max(16, Math.ceil(a.width) + s * 2);
    let c = Math.max(16, Math.ceil(a.ascent + a.descent) + o * 2);
    let f = Math.max(1, e.textRenderScale);
    let l = Math.max(f, e.supersampleScale);
    let b = createCanvasSurface(Math.max(1, Math.ceil(d * l)), Math.max(1, Math.ceil(c * l)));
    let _ = getCanvasContext2d(b);
    let u = createCanvasSurface(Math.max(1, Math.ceil(d * f)), Math.max(1, Math.ceil(c * f)));
    let p = getCanvasContext2d(u);
    let m = createCanvasSurface(d, c);
    let v = getCanvasContext2d(m);
    if (b == null || _ == null || u == null || p == null || m == null || v == null) return null;
    let w = Math.max(s, Math.round((d - a.width) / 2));
    let I = o + a.ascent;
    let C = Math.max(0, r ?? this._baselineShiftByKey.get(this.getCacheKey(e)) ?? 0);
    let E = TextVerticalCalibration.positiveDifference(I, C);
    let R = u.height * t;
    let k = TextVerticalCalibration.computeProbeOffsetY(E, f, t);
    _.setTransform(1, 0, 0, 1, 0, 0);
    _.clearRect(0, 0, b.width, b.height);
    _.fillStyle = "#000000";
    _.fillRect(0, 0, b.width, b.height);
    _.setTransform(l, 0, 0, l, 0, 0);
    _.textBaseline = "alphabetic";
    _.font = e.font;
    _.fillStyle = "#ffffff";
    _.fillText(TextVerticalCalibration.PROBE_GLYPH, w, I);
    p.setTransform(1, 0, 0, 1, 0, 0);
    p.clearRect(0, 0, u.width, u.height);
    p.fillStyle = "#000000";
    p.fillRect(0, 0, u.width, u.height);
    p.imageSmoothingEnabled = true;
    p.imageSmoothingQuality = "high";
    p.drawImage(b, 0, 0, u.width, u.height);
    v.setTransform(1, 0, 0, 1, 0, 0);
    v.clearRect(0, 0, d, c);
    v.fillStyle = "#000000";
    v.fillRect(0, 0, d, c);
    v.imageSmoothingEnabled = true;
    v.imageSmoothingQuality = "high";
    v.drawImage(u, 0, k, d, R);
    return v.getImageData(0, 0, d, c);
  }
  static measureProbeGlyph(e) {
    let t = TextVerticalCalibration._measureContext;
    if (t == null) return { width: 12, ascent: 9, descent: 3 };
    t.font = e;
    let r = t.measureText(TextVerticalCalibration.PROBE_GLYPH);
    return {
      width: Math.max(1, r.width),
      ascent: Math.max(1, r.actualBoundingBoxAscent ?? r.fontBoundingBoxAscent ?? 9),
      descent: Math.max(1, r.actualBoundingBoxDescent ?? r.fontBoundingBoxDescent ?? 3),
    };
  }
  storeBaselineShift(e, t, r) {
    if (!this._baselineShiftByKey.has(e)) {
      this._baselineShiftByKey.set(e, this.computeBaselineShift(t, r));
    }
  }
  computeBaselineShift(e, t) {
    if (t == null) return 0;
    let r = TextVerticalCalibration.measureProbeGlyph(e.font);
    let a = TextVerticalCalibration.probePaddingY(e.fontSize) + r.ascent;
    return Math.max(0, a - t.inkCenterY);
  }
  static findBottomInkRow(e) {
    for (let t = e.height - 1; t >= 0; t--)
      if (TextVerticalCalibration.findStrongestRowSpan(e, t, TextVerticalCalibration.STRONG_INK_THRESHOLD) != null)
        return t;
    return -1;
  }
  static findStrongestRowSpan(e, t, r) {
    let a = null;
    let s = -1;
    let o = 0;
    for (let d = 0; d < e.width; d++) {
      let c = TextVerticalCalibration.luminanceAt(e, d, t);
      if (c > r) {
        if (s < 0) {
          s = d;
          o = 0;
        }
        o += c;
        continue;
      }
      if (s >= 0) {
        let f = { start: s, end: d - 1, strength: o };
        if (a == null || f.strength > a.strength) {
          a = f;
        }
        s = -1;
        o = 0;
      }
    }
    if (s >= 0) {
      let d = { start: s, end: e.width - 1, strength: o };
      if (a == null || d.strength > a.strength) {
        a = d;
      }
    }
    return a;
  }
  static scanColumnForInk(e, t, r, a, s) {
    for (let o = r; o >= 0 && o < e.height; o += a) if (TextVerticalCalibration.luminanceAt(e, t, o) > s) return o;
    return -1;
  }
  static luminanceAt(e, t, r) {
    let a = (r * e.width + t) * 4;
    let s = e.data[a] ?? 0;
    let o = e.data[a + 1] ?? 0;
    let d = e.data[a + 2] ?? 0;
    return 0.2126 * s + 0.7152 * o + 0.0722 * d;
  }
  static probePaddingX(e) {
    return Math.max(TextVerticalCalibration.MIN_PROBE_PADDING_X, Math.ceil(e));
  }
  static probePaddingY(e) {
    return Math.max(TextVerticalCalibration.MIN_PROBE_PADDING_Y, Math.ceil(e * 2));
  }
  static sampleScaleRange(e, t, r) {
    let a = Math.min(e, t);
    let s = Math.max(e, t);
    if (r <= 1 || Math.abs(s - a) <= Number.EPSILON) return [a];
    let o = (s - a) / (r - 1);
    let d = [];
    for (let c = 0; c < r; c++) d.push(a + o * c);
    return d;
  }
  static narrowRangeAround(e, t) {
    if (e.length <= 1 || t < 0 || t >= e.length) return null;
    let r = Math.max(0, t - 1);
    let a = Math.min(e.length - 1, t + 1);
    if (r === a) {
      if (a < e.length - 1) {
        a++;
      } else {
        if (r > 0) {
          r--;
        }
      }
    }
    return { start: e[r], end: e[a] };
  }
  static averageWinners(e, t, r) {
    return e == null && t == null ? r : e == null ? (t ?? r) : t == null ? e : (e + t) / 2;
  }
  static searchBestScale(e, t, r, a) {
    let s = null;
    let o = Number.NEGATIVE_INFINITY;
    let d = e;
    let c = t;
    for (let f = 0; f < TextVerticalCalibration.SEARCH_PASSES; f++) {
      let l = TextVerticalCalibration.sampleScaleRange(d, c, TextVerticalCalibration.SEARCH_SAMPLES);
      let b = null;
      let _ = Number.NEGATIVE_INFINITY;
      let u = -1;
      for (let m = 0; m < l.length; m++) {
        let v = l[m];
        let w = r(v);
        if (w == null) continue;
        let I = a(w);
        if (Number.isFinite(I)) {
          if (I > o) {
            o = I;
            s = v;
          }
          if (I > _) {
            _ = I;
            b = v;
            u = m;
          }
        }
      }
      if (b == null || u < 0 || l.length <= 1) break;
      let p = TextVerticalCalibration.narrowRangeAround(l, u);
      if (p == null) break;
      d = p.start;
      c = p.end;
    }
    return s;
  }
  static roundScaleKey(e) {
    return Math.round(e * 1e12) / 1e12;
  }
  logCalibration(e, t, r, a) {
    if (!(!TextVerticalCalibration.LOG_CALIBRATION || typeof console > "u")) {
      console.info("[FlashTextVerticalCalibration]", { cacheKey: e, scaleY: t, fromCache: r, ...a });
    }
  }
};
