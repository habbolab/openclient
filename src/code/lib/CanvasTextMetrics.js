var contextSettings;
var CanvasTextMetrics;
var CanvasTextMetricsExport;
var initCanvasTextMetrics = __esm(() => {
  "use strict";

  initLRU();
  initDOMAdapter();
  initMeasureTaggedText();
  initParseTaggedText();
  initIsNewline();
  initWordWrap();
  contextSettings = { willReadFrequently: true };
  CanvasTextMetrics = class CanvasTextMetrics {
    static {
      __name(this, "_CanvasTextMetrics");
    }
    static get experimentalLetterSpacingSupported() {
      let e = CanvasTextMetrics._experimentalLetterSpacingSupported;
      if (e === void 0) {
        let t = DOMAdapter.get().getCanvasRenderingContext2D().prototype;
        e = CanvasTextMetrics._experimentalLetterSpacingSupported = "letterSpacing" in t || "textLetterSpacing" in t;
      }
      return e;
    }
    constructor(e, t, r, a, s, o, d, c, f, l) {
      this.text = e;
      this.style = t;
      this.width = r;
      this.height = a;
      this.lines = s;
      this.lineWidths = o;
      this.lineHeight = d;
      this.maxLineWidth = c;
      this.fontProperties = f;
      if (l) {
        this.runsByLine = l.runsByLine;
        this.lineAscents = l.lineAscents;
        this.lineDescents = l.lineDescents;
        this.lineHeights = l.lineHeights;
        this.hasDropShadow = l.hasDropShadow;
      }
    }
    static measureText(e = " ", t, r = CanvasTextMetrics._canvas, a = t.wordWrap) {
      let s = `${e}-${t.styleKey}-wordWrap-${a}`;
      if (CanvasTextMetrics._measurementCache.has(s)) return CanvasTextMetrics._measurementCache.get(s);
      if (hasTagStyles(t) && hasTagMarkup(e)) {
        let E = measureTaggedText(
          e,
          t,
          a,
          CanvasTextMetrics._context,
          CanvasTextMetrics._measureText,
          CanvasTextMetrics._measureTextAdvance,
          CanvasTextMetrics.measureFont,
          CanvasTextMetrics.canBreakChars,
          CanvasTextMetrics.wordWrapSplit,
        );
        let R = new CanvasTextMetrics(
          e,
          t,
          E.width,
          E.height,
          E.lines,
          E.lineWidths,
          E.lineHeight,
          E.maxLineWidth,
          E.fontProperties,
          {
            runsByLine: E.runsByLine,
            lineAscents: E.lineAscents,
            lineDescents: E.lineDescents,
            lineHeights: E.lineHeights,
            hasDropShadow: E.hasDropShadow,
          },
        );
        CanvasTextMetrics._measurementCache.set(s, R);
        return R;
      }
      let d = t._fontString;
      let c = CanvasTextMetrics.measureFont(d);
      if (c.fontSize === 0) {
        c.fontSize = t.fontSize;
        c.ascent = t.fontSize;
        c.descent = 0;
      }
      let f = CanvasTextMetrics._context;
      f.font = d;
      let b = (a ? CanvasTextMetrics._wordWrap(e, t, r) : e).split(newlineRegex);
      let _ = new Array(b.length);
      let u = 0;
      for (let E = 0; E < b.length; E++) {
        let R = CanvasTextMetrics._measureText(b[E], t.letterSpacing, f);
        _[E] = R;
        u = Math.max(u, R);
      }
      let p = t._stroke?.width ?? 0;
      let m = t.lineHeight || c.fontSize;
      let v = CanvasTextMetrics._adjustWidthForStyle(u, t);
      let w = Math.max(m, c.fontSize + p) + (b.length - 1) * (m + t.leading);
      let I = CanvasTextMetrics._adjustHeightForStyle(w, t);
      let C = new CanvasTextMetrics(e, t, v, I, b, _, m + t.leading, u, c);
      CanvasTextMetrics._measurementCache.set(s, C);
      return C;
    }
    static _adjustWidthForStyle(e, t) {
      let r = t._stroke?.width || 0;
      let a = e + r;
      if (t.dropShadow) {
        a += t.dropShadow.distance;
      }
      return a;
    }
    static _adjustHeightForStyle(e, t) {
      let r = e;
      if (t.dropShadow) {
        r += t.dropShadow.distance;
      }
      return r;
    }
    static _measureText(e, t, r) {
      let { metricWidth: a, metrics: s, letterSpacingVal: o } = CanvasTextMetrics._measureTextCore(e, t, r);
      let d = -(s.actualBoundingBoxLeft ?? 0);
      let f = (s.actualBoundingBoxRight ?? 0) - d;
      if (s.width > 0) {
        f += o;
      }
      return Math.max(a, f);
    }
    static _measureTextAdvance(e, t, r) {
      return CanvasTextMetrics._measureTextCore(e, t, r).metricWidth;
    }
    static _measureTextCore(e, t, r) {
      let a = false;
      if (CanvasTextMetrics.experimentalLetterSpacingSupported) {
        if (CanvasTextMetrics.experimentalLetterSpacing) {
          r.letterSpacing = `${t}px`;
          r.textLetterSpacing = `${t}px`;
          a = true;
        } else {
          r.letterSpacing = "0px";
          r.textLetterSpacing = "0px";
        }
      }
      let s = r.measureText(e);
      let o = s.width;
      let d = 0;
      if (o > 0) {
        if (a) {
          d = -t;
        } else {
          d = (CanvasTextMetrics.graphemeSegmenter(e).length - 1) * t;
        }
        o += d;
      }
      return { metricWidth: o, metrics: s, letterSpacingVal: d };
    }
    static _wordWrap(e, t, r = CanvasTextMetrics._canvas) {
      return wordWrap(
        e,
        t,
        r,
        CanvasTextMetrics._measureTextAdvance,
        CanvasTextMetrics.canBreakWords,
        CanvasTextMetrics.canBreakChars,
        CanvasTextMetrics.wordWrapSplit,
      );
    }
    static isBreakingSpace(e, t) {
      return isBreakingSpace(e, t);
    }
    static canBreakWords(e, t) {
      return t;
    }
    static canBreakChars(e, t, r, a, s) {
      return true;
    }
    static wordWrapSplit(e) {
      return CanvasTextMetrics.graphemeSegmenter(e);
    }
    static measureFont(e) {
      if (CanvasTextMetrics._fonts[e]) return CanvasTextMetrics._fonts[e];
      let t = CanvasTextMetrics._context;
      t.font = e;
      let r = t.measureText(CanvasTextMetrics.METRICS_STRING + CanvasTextMetrics.BASELINE_SYMBOL);
      let a = r.actualBoundingBoxAscent ?? 0;
      let s = r.actualBoundingBoxDescent ?? 0;
      let o = { ascent: a, descent: s, fontSize: a + s };
      CanvasTextMetrics._fonts[e] = o;
      return o;
    }
    static clearMetrics(e = "") {
      if (e) {
        delete CanvasTextMetrics._fonts[e];
      } else {
        CanvasTextMetrics._fonts = {};
      }
    }
    static get _canvas() {
      if (!CanvasTextMetrics.__canvas) {
        let e;
        try {
          let t = new OffscreenCanvas(0, 0);
          if (t.getContext("2d", contextSettings)?.measureText) {
            CanvasTextMetrics.__canvas = t;
            return t;
          }
          e = DOMAdapter.get().createCanvas();
        } catch {
          e = DOMAdapter.get().createCanvas();
        }
        e.width = e.height = 10;
        CanvasTextMetrics.__canvas = e;
      }
      return CanvasTextMetrics.__canvas;
    }
    static get _context() {
      if (!CanvasTextMetrics.__context) {
        CanvasTextMetrics.__context = CanvasTextMetrics._canvas.getContext("2d", contextSettings);
      }
      return CanvasTextMetrics.__context;
    }
  };
  CanvasTextMetrics.METRICS_STRING = "|\xC9q\xC5";
  CanvasTextMetrics.BASELINE_SYMBOL = "M";
  CanvasTextMetrics.BASELINE_MULTIPLIER = 1.4;
  CanvasTextMetrics.HEIGHT_MULTIPLIER = 2;
  CanvasTextMetrics.graphemeSegmenter = (() => {
    if (typeof Intl?.Segmenter == "function") {
      let i = new Intl.Segmenter();
      return (e) => {
        let t = i.segment(e);
        let r = [];
        let a = 0;
        for (let s of t) r[a++] = s.segment;
        return r;
      };
    }
    return (i) => [...i];
  })();
  CanvasTextMetrics.experimentalLetterSpacing = false;
  CanvasTextMetrics._fonts = {};
  CanvasTextMetrics._measurementCache = lru(1e3);
  CanvasTextMetricsExport = CanvasTextMetrics;
});
