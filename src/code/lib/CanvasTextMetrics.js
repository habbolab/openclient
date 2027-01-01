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
      let supported = CanvasTextMetrics._experimentalLetterSpacingSupported;
      if (supported === void 0) {
        let prototype = DOMAdapter.get().getCanvasRenderingContext2D().prototype;
        supported = CanvasTextMetrics._experimentalLetterSpacingSupported =
          "letterSpacing" in prototype || "textLetterSpacing" in prototype;
      }
      return supported;
    }
    constructor(text, style, width, height, lines, lineWidths, lineHeight, maxLineWidth, fontProperties, taggedData) {
      this.text = text;
      this.style = style;
      this.width = width;
      this.height = height;
      this.lines = lines;
      this.lineWidths = lineWidths;
      this.lineHeight = lineHeight;
      this.maxLineWidth = maxLineWidth;
      this.fontProperties = fontProperties;
      if (taggedData) {
        this.runsByLine = taggedData.runsByLine;
        this.lineAscents = taggedData.lineAscents;
        this.lineDescents = taggedData.lineDescents;
        this.lineHeights = taggedData.lineHeights;
        this.hasDropShadow = taggedData.hasDropShadow;
      }
    }
    static measureText(text = " ", style, canvas = CanvasTextMetrics._canvas, wrapWords = style.wordWrap) {
      let cacheKey = `${text}-${style.styleKey}-wordWrap-${wrapWords}`;
      if (CanvasTextMetrics._measurementCache.has(cacheKey)) return CanvasTextMetrics._measurementCache.get(cacheKey);
      if (hasTagStyles(style) && hasTagMarkup(text)) {
        let taggedMetrics = measureTaggedText(
          text,
          style,
          wrapWords,
          CanvasTextMetrics._context,
          CanvasTextMetrics._measureText,
          CanvasTextMetrics._measureTextAdvance,
          CanvasTextMetrics.measureFont,
          CanvasTextMetrics.canBreakChars,
          CanvasTextMetrics.wordWrapSplit,
        );
        let canvasTextMetrics = new CanvasTextMetrics(
          text,
          style,
          taggedMetrics.width,
          taggedMetrics.height,
          taggedMetrics.lines,
          taggedMetrics.lineWidths,
          taggedMetrics.lineHeight,
          taggedMetrics.maxLineWidth,
          taggedMetrics.fontProperties,
          {
            runsByLine: taggedMetrics.runsByLine,
            lineAscents: taggedMetrics.lineAscents,
            lineDescents: taggedMetrics.lineDescents,
            lineHeights: taggedMetrics.lineHeights,
            hasDropShadow: taggedMetrics.hasDropShadow,
          },
        );
        CanvasTextMetrics._measurementCache.set(cacheKey, canvasTextMetrics);
        return canvasTextMetrics;
      }
      let fontString = style._fontString;
      let fontProperties = CanvasTextMetrics.measureFont(fontString);
      if (fontProperties.fontSize === 0) {
        fontProperties.fontSize = style.fontSize;
        fontProperties.ascent = style.fontSize;
        fontProperties.descent = 0;
      }
      let context = CanvasTextMetrics._context;
      context.font = fontString;
      let lines = (wrapWords ? CanvasTextMetrics._wordWrap(text, style, canvas) : text).split(newlineRegex);
      let lineWidths = new Array(lines.length);
      let maxLineWidth = 0;
      for (let i = 0; i < lines.length; i++) {
        let lineWidth = CanvasTextMetrics._measureText(lines[i], style.letterSpacing, context);
        lineWidths[i] = lineWidth;
        maxLineWidth = Math.max(maxLineWidth, lineWidth);
      }
      let width = style._stroke?.width ?? 0;
      let lineHeight = style.lineHeight || fontProperties.fontSize;
      let totalWidth = CanvasTextMetrics._adjustWidthForStyle(maxLineWidth, style);
      let contentHeight =
        Math.max(lineHeight, fontProperties.fontSize + width) + (lines.length - 1) * (lineHeight + style.leading);
      let totalHeight = CanvasTextMetrics._adjustHeightForStyle(contentHeight, style);
      let canvasTextMetrics = new CanvasTextMetrics(
        text,
        style,
        totalWidth,
        totalHeight,
        lines,
        lineWidths,
        lineHeight + style.leading,
        maxLineWidth,
        fontProperties,
      );
      CanvasTextMetrics._measurementCache.set(cacheKey, canvasTextMetrics);
      return canvasTextMetrics;
    }
    static _adjustWidthForStyle(contentWidth, style) {
      let width = style._stroke?.width || 0;
      let adjustedWidth = contentWidth + width;
      if (style.dropShadow) {
        adjustedWidth += style.dropShadow.distance;
      }
      return adjustedWidth;
    }
    static _adjustHeightForStyle(contentHeight, style) {
      let adjustedHeight = contentHeight;
      if (style.dropShadow) {
        adjustedHeight += style.dropShadow.distance;
      }
      return adjustedHeight;
    }
    static _measureText(text, letterSpacing, context) {
      let { metricWidth, metrics, letterSpacingVal } = CanvasTextMetrics._measureTextCore(text, letterSpacing, context);
      let left = -(metrics.actualBoundingBoxLeft ?? 0);
      let inkWidth = (metrics.actualBoundingBoxRight ?? 0) - left;
      if (metrics.width > 0) {
        inkWidth += letterSpacingVal;
      }
      return Math.max(metricWidth, inkWidth);
    }
    static _measureTextAdvance(text, letterSpacing, context) {
      return CanvasTextMetrics._measureTextCore(text, letterSpacing, context).metricWidth;
    }
    static _measureTextCore(text, letterSpacing, context) {
      let useNativeSpacing = false;
      if (CanvasTextMetrics.experimentalLetterSpacingSupported) {
        if (CanvasTextMetrics.experimentalLetterSpacing) {
          context.letterSpacing = `${letterSpacing}px`;
          context.textLetterSpacing = `${letterSpacing}px`;
          useNativeSpacing = true;
        } else {
          context.letterSpacing = "0px";
          context.textLetterSpacing = "0px";
        }
      }
      let metrics = context.measureText(text);
      let metricWidth = metrics.width;
      let letterSpacingVal = 0;
      if (metricWidth > 0) {
        if (useNativeSpacing) {
          letterSpacingVal = -letterSpacing;
        } else {
          letterSpacingVal = (CanvasTextMetrics.graphemeSegmenter(text).length - 1) * letterSpacing;
        }
        metricWidth += letterSpacingVal;
      }
      return { metricWidth, metrics, letterSpacingVal };
    }
    static _wordWrap(text, style, canvas = CanvasTextMetrics._canvas) {
      return wordWrap(
        text,
        style,
        canvas,
        CanvasTextMetrics._measureTextAdvance,
        CanvasTextMetrics.canBreakWords,
        CanvasTextMetrics.canBreakChars,
        CanvasTextMetrics.wordWrapSplit,
      );
    }
    static isBreakingSpace(char, nextChar) {
      return isBreakingSpace(char, nextChar);
    }
    static canBreakWords(word, breakWords) {
      return breakWords;
    }
    static canBreakChars(char, nextChar, token, index, breakWords) {
      return true;
    }
    static wordWrapSplit(text) {
      return CanvasTextMetrics.graphemeSegmenter(text);
    }
    static measureFont(font) {
      if (CanvasTextMetrics._fonts[font]) return CanvasTextMetrics._fonts[font];
      let context = CanvasTextMetrics._context;
      context.font = font;
      let metrics = context.measureText(CanvasTextMetrics.METRICS_STRING + CanvasTextMetrics.BASELINE_SYMBOL);
      let actualBoundingBoxAscent = metrics.actualBoundingBoxAscent ?? 0;
      let actualBoundingBoxDescent = metrics.actualBoundingBoxDescent ?? 0;
      let fontProperties = {
        ascent: actualBoundingBoxAscent,
        descent: actualBoundingBoxDescent,
        fontSize: actualBoundingBoxAscent + actualBoundingBoxDescent,
      };
      CanvasTextMetrics._fonts[font] = fontProperties;
      return fontProperties;
    }
    static clearMetrics(font = "") {
      if (font) {
        delete CanvasTextMetrics._fonts[font];
      } else {
        CanvasTextMetrics._fonts = {};
      }
    }
    static get _canvas() {
      if (!CanvasTextMetrics.__canvas) {
        let canvas;
        try {
          let offscreenCanvas = new OffscreenCanvas(0, 0);
          if (offscreenCanvas.getContext("2d", contextSettings)?.measureText("M").width >= 0) {
            CanvasTextMetrics.__canvas = offscreenCanvas;
            return offscreenCanvas;
          }
          canvas = DOMAdapter.get().createCanvas();
        } catch {
          canvas = DOMAdapter.get().createCanvas();
        }
        canvas.width = canvas.height = 10;
        CanvasTextMetrics.__canvas = canvas;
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
      let segmenter = new Intl.Segmenter();
      return (text) => {
        let segments = segmenter.segment(text);
        let graphemes = [];
        let index = 0;
        for (let segmentData of segments) graphemes[index++] = segmentData.segment;
        return graphemes;
      };
    }
    return (text) => [...text];
  })();
  CanvasTextMetrics.experimentalLetterSpacing = false;
  CanvasTextMetrics._fonts = {};
  CanvasTextMetrics._measurementCache = lru(1e3);
  CanvasTextMetricsExport = CanvasTextMetrics;
});
