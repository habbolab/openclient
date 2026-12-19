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
      let T = e._stroke;
      d.lineWidth = T.width;
      d.miterLimit = T.miterLimit;
      d.lineJoin = T.join;
      d.lineCap = T.cap;
    }
    d.font = c;
    let m;
    let v;
    let w = e.dropShadow ? 2 : 1;
    let C = (e._stroke?.width ?? 0) / 2;
    let W = (l - u.fontSize) / 2;
    if (l - u.fontSize < 0) {
      W = 0;
    }
    for (let T = 0; T < w; ++T) {
      let k = e.dropShadow && T === 0;
      let S = k ? Math.ceil(Math.max(1, p) + t * 2) : 0;
      let V = S * r;
      if (k) this._setupDropShadow(d, e, r, V);
      else {
        let z = e._gradientBounds;
        let X = e._gradientOffset;
        if (z) {
          let Y = { width: z.width, height: z.height, lineHeight: z.height, lines: s.lines };
          this._setFillAndStrokeStyles(d, e, Y, t, C, X?.x ?? 0, X?.y ?? 0);
        } else if (X) {
          this._setFillAndStrokeStyles(d, e, s, t, C, X.x, X.y);
        } else {
          this._setFillAndStrokeStyles(d, e, s, t, C);
        }
        d.shadowColor = "rgba(0,0,0,0)";
      }
      for (let z = 0; z < f.length; z++) {
        m = C;
        v = C + z * l + u.ascent + W;
        m += this._getAlignmentOffset(b[z], _, e.align);
        let X = 0;
        if (e.align === "justify" && e.wordWrap && z < f.length - 1) {
          let Y = countSpaces(f[z]);
          if (Y > 0) {
            X = (_ - b[z]) / Y;
          }
        }
        if (e._stroke?.width) {
          this._drawLetterSpacing(f[z], e, a, m + t, v + t - S, true, X);
        }
        if (e._fill !== void 0) {
          this._drawLetterSpacing(f[z], e, a, m + t, v + t - S, false, X);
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
      for (let W of C) {
        let T = W.style._stroke?.width ?? 0;
        if (T > v) {
          v = T;
        }
      }
    let w = v / 2;
    let I = [];
    for (let C = 0; C < c.length; C++) {
      let W = c[C];
      let T = [];
      for (let k of W) {
        let S = fontStringFromTextStyle(k.style);
        d.font = S;
        T.push({ width: CanvasTextMetricsExport._measureText(k.text, k.style.letterSpacing, d), font: S });
      }
      I.push(T);
    }
    for (let C = 0; C < m; ++C) {
      let W = u && C === 0;
      let T = W ? Math.ceil(Math.max(1, p) + r * 2) : 0;
      let k = T * a;
      if (!W) {
        d.shadowColor = "rgba(0,0,0,0)";
      }
      let S = w;
      for (let V = 0; V < c.length; V++) {
        let z = c[V];
        let X = f[V];
        let Y = b[V];
        let te = _[V];
        let J = I[V];
        let ce = w;
        ce += this._getAlignmentOffset(X, l, t.align);
        let Ue = 0;
        if (t.align === "justify" && t.wordWrap && V < c.length - 1) {
          let Ct = 0;
          for (let q of z) Ct += countSpaces(q.text);
          if (Ct > 0) {
            Ue = (l - X) / Ct;
          }
        }
        let me = S + Y;
        let Ye = ce + r;
        for (let Ct = 0; Ct < z.length; Ct++) {
          let q = z[Ct];
          let { width: pe, font: De } = J[Ct];
          d.font = De;
          d.textBaseline = q.style.textBaseline;
          if (q.style._stroke?.width) {
            let Ae = q.style._stroke;
            d.lineWidth = Ae.width;
            d.miterLimit = Ae.miterLimit;
            d.lineJoin = Ae.join;
            d.lineCap = Ae.cap;
            if (W) {
              if (q.style.dropShadow) this._setupDropShadow(d, q.style, a, k);
              else {
                let wr = countSpaces(q.text);
                Ye += pe + wr * Ue;
                continue;
              }
            } else {
              let wr = CanvasTextMetricsExport.measureFont(De);
              let pr = q.style.lineHeight || wr.fontSize;
              let na = { width: pe, height: pr, lineHeight: pr, lines: [q.text] };
              d.strokeStyle = getCanvasFillStyle(Ae, d, na, r * 2, Ye - r, S);
            }
            this._drawLetterSpacing(q.text, q.style, s, Ye, me + r - T, true, Ue);
          }
          let Oe = countSpaces(q.text);
          Ye += pe + Oe * Ue;
        }
        Ye = ce + r;
        for (let Ct = 0; Ct < z.length; Ct++) {
          let q = z[Ct];
          let { width: pe, font: De } = J[Ct];
          d.font = De;
          d.textBaseline = q.style.textBaseline;
          if (q.style._fill !== void 0) {
            if (W) {
              if (q.style.dropShadow) this._setupDropShadow(d, q.style, a, k);
              else {
                let Ae = countSpaces(q.text);
                Ye += pe + Ae * Ue;
                continue;
              }
            } else {
              let Ae = CanvasTextMetricsExport.measureFont(De);
              let wr = q.style.lineHeight || Ae.fontSize;
              let pr = { width: pe, height: wr, lineHeight: wr, lines: [q.text] };
              d.fillStyle = getCanvasFillStyle(q.style._fill, d, pr, r * 2, Ye - r, S);
            }
            this._drawLetterSpacing(q.text, q.style, s, Ye, me + r - T, false, Ue);
          }
          let Oe = countSpaces(q.text);
          Ye += pe + Oe * Ue;
        }
        S += te;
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
