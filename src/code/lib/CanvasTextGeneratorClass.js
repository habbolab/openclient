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
    let optimalCanvasAndContext = CanvasPool.getOptimalCanvasAndContext(d, c);
    this._renderTextToCanvas(r, s, a, optimalCanvasAndContext, o);
    let l = r.trim
      ? getCanvasBoundingBox({
          canvas: optimalCanvasAndContext.canvas,
          width: d,
          height: c,
          resolution: 1,
          output: canvasBoundsRect,
        })
      : canvasBoundsRect.set(0, 0, d, c);
    return { canvasAndContext: optimalCanvasAndContext, frame: l };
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
    let lines = s.lines;
    let lineHeight = s.lineHeight;
    let lineWidths = s.lineWidths;
    let maxLineWidth = s.maxLineWidth;
    let fontProperties = s.fontProperties;
    let height = o.height;
    d.resetTransform();
    d.scale(r, r);
    d.textBaseline = e.textBaseline;
    if (e._stroke?.width) {
      let stroke = e._stroke;
      d.lineWidth = stroke.width;
      d.miterLimit = stroke.miterLimit;
      d.lineJoin = stroke.join;
      d.lineCap = stroke.cap;
    }
    d.font = c;
    let m;
    let v;
    let w = e.dropShadow ? 2 : 1;
    let C = (e._stroke?.width ?? 0) / 2;
    let W = (lineHeight - fontProperties.fontSize) / 2;
    if (lineHeight - fontProperties.fontSize < 0) {
      W = 0;
    }
    for (let i = 0; i < w; ++i) {
      let k = e.dropShadow && i === 0;
      let S = k ? Math.ceil(Math.max(1, height) + t * 2) : 0;
      let V = S * r;
      if (k) this._setupDropShadow(d, e, r, V);
      else {
        let gradientBounds = e._gradientBounds;
        let gradientOffset = e._gradientOffset;
        if (gradientBounds) {
          let Y = {
            width: gradientBounds.width,
            height: gradientBounds.height,
            lineHeight: gradientBounds.height,
            lines: s.lines,
          };
          this._setFillAndStrokeStyles(d, e, Y, t, C, gradientOffset?.x ?? 0, gradientOffset?.y ?? 0);
        } else if (gradientOffset) {
          this._setFillAndStrokeStyles(d, e, s, t, C, gradientOffset.x, gradientOffset.y);
        } else {
          this._setFillAndStrokeStyles(d, e, s, t, C);
        }
        d.shadowColor = "rgba(0,0,0,0)";
      }
      for (let j = 0; j < lines.length; j++) {
        m = C;
        v = C + j * lineHeight + fontProperties.ascent + W;
        m += this._getAlignmentOffset(lineWidths[j], maxLineWidth, e.align);
        let X = 0;
        if (e.align === "justify" && e.wordWrap && j < lines.length - 1) {
          let Y = countSpaces(lines[j]);
          if (Y > 0) {
            X = (maxLineWidth - lineWidths[j]) / Y;
          }
        }
        if (e._stroke?.width) {
          this._drawLetterSpacing(lines[j], e, a, m + t, v + t - S, true, X);
        }
        if (e._fill !== void 0) {
          this._drawLetterSpacing(lines[j], e, a, m + t, v + t - S, false, X);
        }
      }
    }
  }
  _renderTaggedTextToCanvas(e, t, r, a, s) {
    let { canvas: o, context: d } = s;
    let { runsByLine: c, lineWidths: f, maxLineWidth: l, lineAscents: b, lineHeights: _, hasDropShadow: u } = e;
    let height = o.height;
    d.resetTransform();
    d.scale(a, a);
    d.textBaseline = t.textBaseline;
    let m = u ? 2 : 1;
    let v = t._stroke?.width ?? 0;
    for (let C of c)
      for (let W of C) {
        let width = W.style._stroke?.width ?? 0;
        if (width > v) {
          v = width;
        }
      }
    let w = v / 2;
    let I = [];
    for (let i = 0; i < c.length; i++) {
      let W = c[i];
      let T = [];
      for (let k of W) {
        let S = fontStringFromTextStyle(k.style);
        d.font = S;
        T.push({ width: CanvasTextMetricsExport._measureText(k.text, k.style.letterSpacing, d), font: S });
      }
      I.push(T);
    }
    for (let i = 0; i < m; ++i) {
      let W = u && i === 0;
      let T = W ? Math.ceil(Math.max(1, height) + r * 2) : 0;
      let k = T * a;
      if (!W) {
        d.shadowColor = "rgba(0,0,0,0)";
      }
      let S = w;
      for (let j = 0; j < c.length; j++) {
        let z = c[j];
        let X = f[j];
        let Y = b[j];
        let te = _[j];
        let J = I[j];
        let ce = w;
        ce += this._getAlignmentOffset(X, l, t.align);
        let Ue = 0;
        if (t.align === "justify" && t.wordWrap && j < c.length - 1) {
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
            let stroke = q.style._stroke;
            d.lineWidth = stroke.width;
            d.miterLimit = stroke.miterLimit;
            d.lineJoin = stroke.join;
            d.lineCap = stroke.cap;
            if (W) {
              if (q.style.dropShadow) this._setupDropShadow(d, q.style, a, k);
              else {
                let wr = countSpaces(q.text);
                Ye += pe + wr * Ue;
                continue;
              }
            } else {
              let wr = CanvasTextMetricsExport.measureFont(De);
              let lineHeight = q.style.lineHeight || wr.fontSize;
              let na = { width: pe, height: lineHeight, lineHeight, lines: [q.text] };
              d.strokeStyle = getCanvasFillStyle(stroke, d, na, r * 2, Ye - r, S);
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
              let lineHeight = q.style.lineHeight || Ae.fontSize;
              let pr = { width: pe, height: lineHeight, lineHeight, lines: [q.text] };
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
    let dropShadow = t.dropShadow;
    let color = dropShadow.color;
    let alpha = dropShadow.alpha;
    e.shadowColor = ___a.shared.setValue(color).setAlpha(alpha).toRgbaString();
    let c = dropShadow.blur * r;
    let f = dropShadow.distance * r;
    e.shadowBlur = c;
    e.shadowOffsetX = Math.cos(dropShadow.angle) * f;
    e.shadowOffsetY = Math.sin(dropShadow.angle) * f + a;
  }
  _getAlignmentOffset(e, t, r) {
    return r === "right" ? t - e : r === "center" ? (t - e) / 2 : 0;
  }
  _drawLetterSpacing(e, t, r, a, s, o = false, d = 0) {
    let { context: c } = r;
    let letterSpacing = t.letterSpacing;
    let l = false;
    if (CanvasTextMetricsExport.experimentalLetterSpacingSupported) {
      if (CanvasTextMetricsExport.experimentalLetterSpacing) {
        c.letterSpacing = `${letterSpacing}px`;
        c.textLetterSpacing = `${letterSpacing}px`;
        l = true;
      } else {
        c.letterSpacing = "0px";
        c.textLetterSpacing = "0px";
      }
    }
    if ((letterSpacing === 0 || l) && d === 0) {
      if (o) {
        c.strokeText(e, a, s);
      } else {
        c.fillText(e, a, s);
      }
      return;
    }
    if (d !== 0 && (letterSpacing === 0 || l)) {
      let m = e.split(" ");
      let v = a;
      let width = c.measureText(" ").width;
      for (let i = 0; i < m.length; i++) {
        if (o) {
          c.strokeText(m[i], v, s);
        } else {
          c.fillText(m[i], v, s);
        }
        v += c.measureText(m[i]).width + width + d;
      }
      return;
    }
    let b = a;
    let _ = CanvasTextMetricsExport.graphemeSegmenter(e);
    let u = c.measureText(e).width;
    let p = 0;
    for (let i = 0; i < _.length; ++i) {
      let v = _[i];
      if (o) {
        c.strokeText(v, b, s);
      } else {
        c.fillText(v, b, s);
      }
      let w = "";
      for (let j = i + 1; j < _.length; ++j) w += _[j];
      p = c.measureText(w).width;
      b += u - p + letterSpacing;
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
