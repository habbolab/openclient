var CanvasTextGeneratorClass = class {
  static {
    __name(this, "CanvasTextGeneratorClass");
  }
  getCanvasAndContext(e) {
    let { text: t, style: r, resolution: a = 1 } = e;
    let s = r._getFinalPadding();
    let o = CanvasTextMetricsExport.measureText(t || " ", r);
    let d = Math.ceil(Math.ceil(Math.max(1, o.width) + s * 2) * a);
    let c = Math.ceil(Math.ceil(Math.max(1, o.height) + s * 2) * a);
    let f = CanvasPool.getOptimalCanvasAndContext(d, c);
    this._renderTextToCanvas(r, s, a, f, o);
    let l = r.trim
      ? getCanvasBoundingBox({ canvas: f.canvas, width: d, height: c, resolution: 1, output: canvasBoundsRect })
      : canvasBoundsRect.set(0, 0, d, c);
    return { canvasAndContext: f, frame: l };
  }
  returnCanvasAndContext(e) {
    CanvasPool.returnCanvasAndContext(e);
  }
  _renderTextToCanvas(e, t, r, a, s) {
    if (s.runsByLine && s.runsByLine.length > 0) {
      this._renderTaggedTextToCanvas(s, e, t, r, a);
      return;
    }
    let { canvas: o, context: d } = a;
    let c = fontStringFromTextStyle(e);
    let f = s.lines;
    let l = s.lineHeight;
    let b = s.lineWidths;
    let _ = s.maxLineWidth;
    let u = s.fontProperties;
    let p = o.height;
    d.resetTransform();
    d.scale(r, r);
    d.textBaseline = e.textBaseline;
    if (e._stroke?.width) {
      let R = e._stroke;
      d.lineWidth = R.width;
      d.miterLimit = R.miterLimit;
      d.lineJoin = R.join;
      d.lineCap = R.cap;
    }
    d.font = c;
    let m;
    let v;
    let w = e.dropShadow ? 2 : 1;
    let C = (e._stroke?.width ?? 0) / 2;
    let E = (l - u.fontSize) / 2;
    if (l - u.fontSize < 0) {
      E = 0;
    }
    for (let R = 0; R < w; ++R) {
      let k = e.dropShadow && R === 0;
      let S = k ? Math.ceil(Math.max(1, p) + t * 2) : 0;
      let G = S * r;
      if (k) this._setupDropShadow(d, e, r, G);
      else {
        let z = e._gradientBounds;
        let Y = e._gradientOffset;
        if (z) {
          let X = { width: z.width, height: z.height, lineHeight: z.height, lines: s.lines };
          this._setFillAndStrokeStyles(d, e, X, t, C, Y?.x ?? 0, Y?.y ?? 0);
        } else if (Y) {
          this._setFillAndStrokeStyles(d, e, s, t, C, Y.x, Y.y);
        } else {
          this._setFillAndStrokeStyles(d, e, s, t, C);
        }
        d.shadowColor = "rgba(0,0,0,0)";
      }
      for (let z = 0; z < f.length; z++) {
        m = C;
        v = C + z * l + u.ascent + E;
        m += this._getAlignmentOffset(b[z], _, e.align);
        let Y = 0;
        if (e.align === "justify" && e.wordWrap && z < f.length - 1) {
          let X = countSpaces(f[z]);
          if (X > 0) {
            Y = (_ - b[z]) / X;
          }
        }
        if (e._stroke?.width) {
          this._drawLetterSpacing(f[z], e, a, m + t, v + t - S, true, Y);
        }
        if (e._fill !== void 0) {
          this._drawLetterSpacing(f[z], e, a, m + t, v + t - S, false, Y);
        }
      }
    }
  }
  _renderTaggedTextToCanvas(e, t, r, a, s) {
    let { canvas: o, context: d } = s;
    let { runsByLine: c, lineWidths: f, maxLineWidth: l, lineAscents: b, lineHeights: _, hasDropShadow: u } = e;
    let p = o.height;
    d.resetTransform();
    d.scale(a, a);
    d.textBaseline = t.textBaseline;
    let m = u ? 2 : 1;
    let v = t._stroke?.width ?? 0;
    for (let C of c)
      for (let E of C) {
        let R = E.style._stroke?.width ?? 0;
        if (R > v) {
          v = R;
        }
      }
    let w = v / 2;
    let I = [];
    for (let C = 0; C < c.length; C++) {
      let E = c[C];
      let R = [];
      for (let k of E) {
        let S = fontStringFromTextStyle(k.style);
        d.font = S;
        R.push({ width: CanvasTextMetricsExport._measureText(k.text, k.style.letterSpacing, d), font: S });
      }
      I.push(R);
    }
    for (let C = 0; C < m; ++C) {
      let E = u && C === 0;
      let R = E ? Math.ceil(Math.max(1, p) + r * 2) : 0;
      let k = R * a;
      if (!E) {
        d.shadowColor = "rgba(0,0,0,0)";
      }
      let S = w;
      for (let G = 0; G < c.length; G++) {
        let z = c[G];
        let Y = f[G];
        let X = b[G];
        let ee = _[G];
        let te = I[G];
        let oe = w;
        oe += this._getAlignmentOffset(Y, l, t.align);
        let He = 0;
        if (t.align === "justify" && t.wordWrap && G < c.length - 1) {
          let wt = 0;
          for (let q of z) wt += countSpaces(q.text);
          if (wt > 0) {
            He = (l - Y) / wt;
          }
        }
        let le = S + X;
        let Qe = oe + r;
        for (let wt = 0; wt < z.length; wt++) {
          let q = z[wt];
          let { width: _e, font: Se } = te[wt];
          d.font = Se;
          d.textBaseline = q.style.textBaseline;
          if (q.style._stroke?.width) {
            let Ee = q.style._stroke;
            d.lineWidth = Ee.width;
            d.miterLimit = Ee.miterLimit;
            d.lineJoin = Ee.join;
            d.lineCap = Ee.cap;
            if (E) {
              if (q.style.dropShadow) this._setupDropShadow(d, q.style, a, k);
              else {
                let pr = countSpaces(q.text);
                Qe += _e + pr * He;
                continue;
              }
            } else {
              let pr = CanvasTextMetricsExport.measureFont(Se);
              let lr = q.style.lineHeight || pr.fontSize;
              let Ji = { width: _e, height: lr, lineHeight: lr, lines: [q.text] };
              d.strokeStyle = getCanvasFillStyle(Ee, d, Ji, r * 2, Qe - r, S);
            }
            this._drawLetterSpacing(q.text, q.style, s, Qe, le + r - R, true, He);
          }
          let Pe = countSpaces(q.text);
          Qe += _e + Pe * He;
        }
        Qe = oe + r;
        for (let wt = 0; wt < z.length; wt++) {
          let q = z[wt];
          let { width: _e, font: Se } = te[wt];
          d.font = Se;
          d.textBaseline = q.style.textBaseline;
          if (q.style._fill !== void 0) {
            if (E) {
              if (q.style.dropShadow) this._setupDropShadow(d, q.style, a, k);
              else {
                let Ee = countSpaces(q.text);
                Qe += _e + Ee * He;
                continue;
              }
            } else {
              let Ee = CanvasTextMetricsExport.measureFont(Se);
              let pr = q.style.lineHeight || Ee.fontSize;
              let lr = { width: _e, height: pr, lineHeight: pr, lines: [q.text] };
              d.fillStyle = getCanvasFillStyle(q.style._fill, d, lr, r * 2, Qe - r, S);
            }
            this._drawLetterSpacing(q.text, q.style, s, Qe, le + r - R, false, He);
          }
          let Pe = countSpaces(q.text);
          Qe += _e + Pe * He;
        }
        S += ee;
      }
    }
  }
  _setFillAndStrokeStyles(e, t, r, a, s, o = 0, d = 0) {
    e.fillStyle = t._fill ? getCanvasFillStyle(t._fill, e, r, a * 2, o, d) : null;
    if (t._stroke?.width) {
      let c = s + a * 2;
      e.strokeStyle = getCanvasFillStyle(t._stroke, e, r, c, o, d);
    }
  }
  _setupDropShadow(e, t, r, a) {
    e.fillStyle = "black";
    e.strokeStyle = "black";
    let s = t.dropShadow;
    let o = s.color;
    let d = s.alpha;
    e.shadowColor = ___a.shared.setValue(o).setAlpha(d).toRgbaString();
    let c = s.blur * r;
    let f = s.distance * r;
    e.shadowBlur = c;
    e.shadowOffsetX = Math.cos(s.angle) * f;
    e.shadowOffsetY = Math.sin(s.angle) * f + a;
  }
  _getAlignmentOffset(e, t, r) {
    return r === "right" ? t - e : r === "center" ? (t - e) / 2 : 0;
  }
  _drawLetterSpacing(e, t, r, a, s, o = false, d = 0) {
    let { context: c } = r;
    let f = t.letterSpacing;
    let l = false;
    if (CanvasTextMetricsExport.experimentalLetterSpacingSupported) {
      if (CanvasTextMetricsExport.experimentalLetterSpacing) {
        c.letterSpacing = `${f}px`;
        c.textLetterSpacing = `${f}px`;
        l = true;
      } else {
        c.letterSpacing = "0px";
        c.textLetterSpacing = "0px";
      }
    }
    if ((f === 0 || l) && d === 0) {
      if (o) {
        c.strokeText(e, a, s);
      } else {
        c.fillText(e, a, s);
      }
      return;
    }
    if (d !== 0 && (f === 0 || l)) {
      let m = e.split(" ");
      let v = a;
      let w = c.measureText(" ").width;
      for (let I = 0; I < m.length; I++) {
        if (o) {
          c.strokeText(m[I], v, s);
        } else {
          c.fillText(m[I], v, s);
        }
        v += c.measureText(m[I]).width + w + d;
      }
      return;
    }
    let b = a;
    let _ = CanvasTextMetricsExport.graphemeSegmenter(e);
    let u = c.measureText(e).width;
    let p = 0;
    for (let m = 0; m < _.length; ++m) {
      let v = _[m];
      if (o) {
        c.strokeText(v, b, s);
      } else {
        c.fillText(v, b, s);
      }
      let w = "";
      for (let I = m + 1; I < _.length; ++I) w += _[I];
      p = c.measureText(w).width;
      b += u - p + f;
      if (v === " ") {
        b += d;
      }
      u = p;
    }
  }
};
var canvasTextGenerator = new CanvasTextGeneratorClass();
initCanvasTextMetrics();
initTextStyle();
initTextureStyle();
initWarn();
