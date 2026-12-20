var CanvasTextGeneratorClass = class {
  static {
    __name(this, "CanvasTextGeneratorClass");
  }
  getCanvasAndContext(options) {
    let { text, style, resolution: resolution = 1 } = options;
    let padding = style._getFinalPadding();
    let metrics = CanvasTextMetricsExport.measureText(text || " ", style);
    let canvasWidth = Math.ceil(Math.ceil(Math.max(1, metrics.width) + padding * 2) * resolution);
    let canvasHeight = Math.ceil(Math.ceil(Math.max(1, metrics.height) + padding * 2) * resolution);
    let optimalCanvasAndContext = CanvasPool.getOptimalCanvasAndContext(canvasWidth, canvasHeight);
    this._renderTextToCanvas(style, padding, resolution, optimalCanvasAndContext, metrics);
    let frame = style.trim
      ? getCanvasBoundingBox({
          canvas: optimalCanvasAndContext.canvas,
          width: canvasWidth,
          height: canvasHeight,
          resolution: 1,
          output: canvasBoundsRect,
        })
      : canvasBoundsRect.set(0, 0, canvasWidth, canvasHeight);
    return { canvasAndContext: optimalCanvasAndContext, frame };
  }
  returnCanvasAndContext(canvasAndContext) {
    CanvasPool.returnCanvasAndContext(canvasAndContext);
  }
  _renderTextToCanvas(style, padding, resolution, canvasAndContext, metrics) {
    if (metrics.runsByLine && metrics.runsByLine.length > 0) {
      this._renderTaggedTextToCanvas(metrics, style, padding, resolution, canvasAndContext);
      return;
    }
    let { canvas, context } = canvasAndContext;
    let font = fontStringFromTextStyle(style);
    let lines = metrics.lines;
    let lineHeight = metrics.lineHeight;
    let lineWidths = metrics.lineWidths;
    let maxLineWidth = metrics.maxLineWidth;
    let fontProperties = metrics.fontProperties;
    let height = canvas.height;
    context.resetTransform();
    context.scale(resolution, resolution);
    context.textBaseline = style.textBaseline;
    if (style._stroke?.width) {
      let stroke = style._stroke;
      context.lineWidth = stroke.width;
      context.miterLimit = stroke.miterLimit;
      context.lineJoin = stroke.join;
      context.lineCap = stroke.cap;
    }
    context.font = font;
    let x;
    let y;
    let passes = style.dropShadow ? 2 : 1;
    let strokeOffset = (style._stroke?.width ?? 0) / 2;
    let halfLeading = (lineHeight - fontProperties.fontSize) / 2;
    if (lineHeight - fontProperties.fontSize < 0) {
      halfLeading = 0;
    }
    for (let i = 0; i < passes; ++i) {
      let isShadowPass = style.dropShadow && i === 0;
      let shadowOffset = isShadowPass ? Math.ceil(Math.max(1, height) + padding * 2) : 0;
      let scaledShadowOffset = shadowOffset * resolution;
      if (isShadowPass) this._setupDropShadow(context, style, resolution, scaledShadowOffset);
      else {
        let gradientBounds = style._gradientBounds;
        let gradientOffset = style._gradientOffset;
        if (gradientBounds) {
          let Y = {
            width: gradientBounds.width,
            height: gradientBounds.height,
            lineHeight: gradientBounds.height,
            lines: metrics.lines,
          };
          this._setFillAndStrokeStyles(
            context,
            style,
            Y,
            padding,
            strokeOffset,
            gradientOffset?.x ?? 0,
            gradientOffset?.y ?? 0,
          );
        } else if (gradientOffset) {
          this._setFillAndStrokeStyles(
            context,
            style,
            metrics,
            padding,
            strokeOffset,
            gradientOffset.x,
            gradientOffset.y,
          );
        } else {
          this._setFillAndStrokeStyles(context, style, metrics, padding, strokeOffset);
        }
        context.shadowColor = "rgba(0,0,0,0)";
      }
      for (let j = 0; j < lines.length; j++) {
        x = strokeOffset;
        y = strokeOffset + j * lineHeight + fontProperties.ascent + halfLeading;
        x += this._getAlignmentOffset(lineWidths[j], maxLineWidth, style.align);
        let justifySpacing = 0;
        if (style.align === "justify" && style.wordWrap && j < lines.length - 1) {
          let Y = countSpaces(lines[j]);
          if (Y > 0) {
            justifySpacing = (maxLineWidth - lineWidths[j]) / Y;
          }
        }
        if (style._stroke?.width) {
          this._drawLetterSpacing(
            lines[j],
            style,
            canvasAndContext,
            x + padding,
            y + padding - shadowOffset,
            true,
            justifySpacing,
          );
        }
        if (style._fill !== void 0) {
          this._drawLetterSpacing(
            lines[j],
            style,
            canvasAndContext,
            x + padding,
            y + padding - shadowOffset,
            false,
            justifySpacing,
          );
        }
      }
    }
  }
  _renderTaggedTextToCanvas(metrics, style, padding, resolution, canvasAndContext) {
    let { canvas, context } = canvasAndContext;
    let { runsByLine, lineWidths, maxLineWidth, lineAscents, lineHeights, hasDropShadow } = metrics;
    let height = canvas.height;
    context.resetTransform();
    context.scale(resolution, resolution);
    context.textBaseline = style.textBaseline;
    let passes = hasDropShadow ? 2 : 1;
    let maxStrokeWidth = style._stroke?.width ?? 0;
    for (let runs of runsByLine)
      for (let W of runs) {
        let width = W.style._stroke?.width ?? 0;
        if (width > maxStrokeWidth) {
          maxStrokeWidth = width;
        }
      }
    let halfStrokeWidth = maxStrokeWidth / 2;
    let measuredRuns = [];
    for (let i = 0; i < runsByLine.length; i++) {
      let W = runsByLine[i];
      let T = [];
      for (let k of W) {
        let S = fontStringFromTextStyle(k.style);
        context.font = S;
        T.push({ width: CanvasTextMetricsExport._measureText(k.text, k.style.letterSpacing, context), font: S });
      }
      measuredRuns.push(T);
    }
    for (let i = 0; i < passes; ++i) {
      let W = hasDropShadow && i === 0;
      let T = W ? Math.ceil(Math.max(1, height) + padding * 2) : 0;
      let k = T * resolution;
      if (!W) {
        context.shadowColor = "rgba(0,0,0,0)";
      }
      let S = halfStrokeWidth;
      for (let j = 0; j < runsByLine.length; j++) {
        let lineRuns = runsByLine[j];
        let lineWidth = lineWidths[j];
        let lineAscent = lineAscents[j];
        let currentLineHeight = lineHeights[j];
        let lineMeasures = measuredRuns[j];
        let lineOffsetX = halfStrokeWidth;
        lineOffsetX += this._getAlignmentOffset(lineWidth, maxLineWidth, style.align);
        let spaceExtra = 0;
        if (style.align === "justify" && style.wordWrap && j < runsByLine.length - 1) {
          let Ct = 0;
          for (let q of lineRuns) Ct += countSpaces(q.text);
          if (Ct > 0) {
            spaceExtra = (maxLineWidth - lineWidth) / Ct;
          }
        }
        let baselineY = S + lineAscent;
        let cursorX = lineOffsetX + padding;
        for (let Ct = 0; Ct < lineRuns.length; Ct++) {
          let q = lineRuns[Ct];
          let { width: pe, font: De } = lineMeasures[Ct];
          context.font = De;
          context.textBaseline = q.style.textBaseline;
          if (q.style._stroke?.width) {
            let stroke = q.style._stroke;
            context.lineWidth = stroke.width;
            context.miterLimit = stroke.miterLimit;
            context.lineJoin = stroke.join;
            context.lineCap = stroke.cap;
            if (W) {
              if (q.style.dropShadow) this._setupDropShadow(context, q.style, resolution, k);
              else {
                let wr = countSpaces(q.text);
                cursorX += pe + wr * spaceExtra;
                continue;
              }
            } else {
              let wr = CanvasTextMetricsExport.measureFont(De);
              let lineHeight = q.style.lineHeight || wr.fontSize;
              let strokeGradientMetrics = { width: pe, height: lineHeight, lineHeight, lines: [q.text] };
              context.strokeStyle = getCanvasFillStyle(
                stroke,
                context,
                strokeGradientMetrics,
                padding * 2,
                cursorX - padding,
                S,
              );
            }
            this._drawLetterSpacing(
              q.text,
              q.style,
              canvasAndContext,
              cursorX,
              baselineY + padding - T,
              true,
              spaceExtra,
            );
          }
          let Oe = countSpaces(q.text);
          cursorX += pe + Oe * spaceExtra;
        }
        cursorX = lineOffsetX + padding;
        for (let Ct = 0; Ct < lineRuns.length; Ct++) {
          let q = lineRuns[Ct];
          let { width: pe, font: De } = lineMeasures[Ct];
          context.font = De;
          context.textBaseline = q.style.textBaseline;
          if (q.style._fill !== void 0) {
            if (W) {
              if (q.style.dropShadow) this._setupDropShadow(context, q.style, resolution, k);
              else {
                let Ae = countSpaces(q.text);
                cursorX += pe + Ae * spaceExtra;
                continue;
              }
            } else {
              let Ae = CanvasTextMetricsExport.measureFont(De);
              let lineHeight = q.style.lineHeight || Ae.fontSize;
              let fillGradientMetrics = { width: pe, height: lineHeight, lineHeight, lines: [q.text] };
              context.fillStyle = getCanvasFillStyle(
                q.style._fill,
                context,
                fillGradientMetrics,
                padding * 2,
                cursorX - padding,
                S,
              );
            }
            this._drawLetterSpacing(
              q.text,
              q.style,
              canvasAndContext,
              cursorX,
              baselineY + padding - T,
              false,
              spaceExtra,
            );
          }
          let Oe = countSpaces(q.text);
          cursorX += pe + Oe * spaceExtra;
        }
        S += currentLineHeight;
      }
    }
  }
  _setFillAndStrokeStyles(context, style, metrics, padding, strokeOffset, offsetX = 0, offsetY = 0) {
    context.fillStyle = style._fill
      ? getCanvasFillStyle(style._fill, context, metrics, padding * 2, offsetX, offsetY)
      : null;
    if (style._stroke?.width) {
      let strokePadding = strokeOffset + padding * 2;
      context.strokeStyle = getCanvasFillStyle(style._stroke, context, metrics, strokePadding, offsetX, offsetY);
    }
  }
  _setupDropShadow(context, style, resolution, offsetY) {
    context.fillStyle = "black";
    context.strokeStyle = "black";
    let dropShadow = style.dropShadow;
    let color = dropShadow.color;
    let alpha = dropShadow.alpha;
    context.shadowColor = ___a.shared.setValue(color).setAlpha(alpha).toRgbaString();
    let blur = dropShadow.blur * resolution;
    let distance = dropShadow.distance * resolution;
    context.shadowBlur = blur;
    context.shadowOffsetX = Math.cos(dropShadow.angle) * distance;
    context.shadowOffsetY = Math.sin(dropShadow.angle) * distance + offsetY;
  }
  _getAlignmentOffset(lineWidth, maxLineWidth, align) {
    return align === "right" ? maxLineWidth - lineWidth : align === "center" ? (maxLineWidth - lineWidth) / 2 : 0;
  }
  _drawLetterSpacing(text, style, canvasAndContext, x, y, isStroke = false, spaceExtra = 0) {
    let { context } = canvasAndContext;
    let letterSpacing = style.letterSpacing;
    let useNativeSpacing = false;
    if (CanvasTextMetricsExport.experimentalLetterSpacingSupported) {
      if (CanvasTextMetricsExport.experimentalLetterSpacing) {
        context.letterSpacing = `${letterSpacing}px`;
        context.textLetterSpacing = `${letterSpacing}px`;
        useNativeSpacing = true;
      } else {
        context.letterSpacing = "0px";
        context.textLetterSpacing = "0px";
      }
    }
    if ((letterSpacing === 0 || useNativeSpacing) && spaceExtra === 0) {
      if (isStroke) {
        context.strokeText(text, x, y);
      } else {
        context.fillText(text, x, y);
      }
      return;
    }
    if (spaceExtra !== 0 && (letterSpacing === 0 || useNativeSpacing)) {
      let words = text.split(" ");
      let v = x;
      let width = context.measureText(" ").width;
      for (let i = 0; i < words.length; i++) {
        if (isStroke) {
          context.strokeText(words[i], v, y);
        } else {
          context.fillText(words[i], v, y);
        }
        v += context.measureText(words[i]).width + width + spaceExtra;
      }
      return;
    }
    let cursorX = x;
    let graphemes = CanvasTextMetricsExport.graphemeSegmenter(text);
    let remainingWidth = context.measureText(text).width;
    let nextRemainingWidth = 0;
    for (let i = 0; i < graphemes.length; ++i) {
      let v = graphemes[i];
      if (isStroke) {
        context.strokeText(v, cursorX, y);
      } else {
        context.fillText(v, cursorX, y);
      }
      let rest = "";
      for (let j = i + 1; j < graphemes.length; ++j) rest += graphemes[j];
      nextRemainingWidth = context.measureText(rest).width;
      cursorX += remainingWidth - nextRemainingWidth + letterSpacing;
      if (v === " ") {
        cursorX += spaceExtra;
      }
      remainingWidth = nextRemainingWidth;
    }
  }
};
var canvasTextGenerator = new CanvasTextGeneratorClass();
initCanvasTextMetrics();
initTextStyle();
initTextureStyle();
initWarn();
