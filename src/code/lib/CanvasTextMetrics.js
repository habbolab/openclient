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
        let prototype = DOMAdapter.get().getCanvasRenderingContext2D().prototype;
        e = CanvasTextMetrics._experimentalLetterSpacingSupported =
          "letterSpacing" in prototype || "textLetterSpacing" in prototype;
      }
      return e;
    }
    constructor(text, style, width, height, lines, lineWidths, lineHeight, maxLineWidth, fontProperties, l) {
      this.text = text;
      this.style = style;
      this.width = width;
      this.height = height;
      this.lines = lines;
      this.lineWidths = lineWidths;
      this.lineHeight = lineHeight;
      this.maxLineWidth = maxLineWidth;
      this.fontProperties = fontProperties;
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
        let W = measureTaggedText(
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
        let canvasTextMetrics = new CanvasTextMetrics(
          e,
          t,
          W.width,
          W.height,
          W.lines,
          W.lineWidths,
          W.lineHeight,
          W.maxLineWidth,
          W.fontProperties,
          {
            runsByLine: W.runsByLine,
            lineAscents: W.lineAscents,
            lineDescents: W.lineDescents,
            lineHeights: W.lineHeights,
            hasDropShadow: W.hasDropShadow,
          },
        );
        CanvasTextMetrics._measurementCache.set(s, canvasTextMetrics);
        return canvasTextMetrics;
      }
      let fontString = t._fontString;
      let c = CanvasTextMetrics.measureFont(fontString);
      if (c.fontSize === 0) {
        c.fontSize = t.fontSize;
        c.ascent = t.fontSize;
        c.descent = 0;
      }
      let context = CanvasTextMetrics._context;
      context.font = fontString;
      let b = (a ? CanvasTextMetrics._wordWrap(e, t, r) : e).split(newlineRegex);
      let _ = new Array(b.length);
      let u = 0;
      for (let i = 0; i < b.length; i++) {
        let T = CanvasTextMetrics._measureText(b[i], t.letterSpacing, context);
        _[i] = T;
        u = Math.max(u, T);
      }
      let width = t._stroke?.width ?? 0;
      let lineHeight = t.lineHeight || c.fontSize;
      let v = CanvasTextMetrics._adjustWidthForStyle(u, t);
      let w = Math.max(lineHeight, c.fontSize + width) + (b.length - 1) * (lineHeight + t.leading);
      let I = CanvasTextMetrics._adjustHeightForStyle(w, t);
      let canvasTextMetrics = new CanvasTextMetrics(e, t, v, I, b, _, lineHeight + t.leading, u, c);
      CanvasTextMetrics._measurementCache.set(s, canvasTextMetrics);
      return canvasTextMetrics;
    }
    static _adjustWidthForStyle(e, t) {
      let width = t._stroke?.width || 0;
      let a = e + width;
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
      let context = CanvasTextMetrics._context;
      context.font = e;
      let r = context.measureText(CanvasTextMetrics.METRICS_STRING + CanvasTextMetrics.BASELINE_SYMBOL);
      let actualBoundingBoxAscent = r.actualBoundingBoxAscent ?? 0;
      let actualBoundingBoxDescent = r.actualBoundingBoxDescent ?? 0;
      let o = {
        ascent: actualBoundingBoxAscent,
        descent: actualBoundingBoxDescent,
        fontSize: actualBoundingBoxAscent + actualBoundingBoxDescent,
      };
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
          let offscreenCanvas = new OffscreenCanvas(0, 0);
          if (offscreenCanvas.getContext("2d", contextSettings)?.measureText) {
            CanvasTextMetrics.__canvas = offscreenCanvas;
            return offscreenCanvas;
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
