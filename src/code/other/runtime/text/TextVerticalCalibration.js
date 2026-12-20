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
  getCacheKey(options) {
    return [options.fontFamily, options.fontSize, options.bold ? "bold" : "normal"].join("|");
  }
  getCalibratedScaleY(options) {
    let cacheKey = this.getCacheKey(options);
    let cachedScaleY = this._scaleYByKey.get(cacheKey);
    if (cachedScaleY != null) return cachedScaleY;
    let baseScaleY = TextVerticalCalibration.inverseScale(options.textRenderScale);
    let baseProbe = this.probeScaleY(options, baseScaleY, 0);
    this.storeBaselineShift(cacheKey, options, baseProbe);
    return this.searchScaleY(cacheKey, baseScaleY, (scaleY) =>
      TextVerticalCalibration.roundScaleKey(scaleY) === TextVerticalCalibration.roundScaleKey(baseScaleY)
        ? baseProbe
        : this.probeScaleY(options, scaleY),
    );
  }
  getBaselineShift(options) {
    let cacheKey = this.getCacheKey(options);
    let cachedShift = this._baselineShiftByKey.get(cacheKey);
    if (cachedShift != null) return cachedShift;
    let baselineShift = this.computeBaselineShift(
      options,
      this.probeScaleY(options, TextVerticalCalibration.inverseScale(options.textRenderScale), 0),
    );
    this._baselineShiftByKey.set(cacheKey, baselineShift);
    return baselineShift;
  }
  searchScaleY(cacheKey, baseScale, probe) {
    let cachedScaleY = this._scaleYByKey.get(cacheKey);
    if (cachedScaleY != null) return cachedScaleY;
    let baseScaleY = Math.max(Number.EPSILON, baseScale);
    let map = new Map();
    let measureAtScale = __name((scaleY) => {
      let scaleKey = TextVerticalCalibration.roundScaleKey(scaleY);
      let measurement = map.get(scaleKey);
      if (measurement === void 0) {
        measurement = probe(scaleY);
        map.set(scaleKey, measurement);
      }
      return measurement;
    }, "measureAtScale");
    let baseMeasurement = measureAtScale(baseScaleY);
    let maxScaleY = TextVerticalCalibration.maxExplorationScaleY(baseMeasurement, baseScaleY);
    let topWinner = TextVerticalCalibration.searchBestScale(
      baseScaleY,
      maxScaleY,
      measureAtScale,
      (measurement) => measurement.topEdgeEnergy,
    );
    let bottomWinner = TextVerticalCalibration.searchBestScale(
      baseScaleY,
      maxScaleY,
      measureAtScale,
      (measurement) => measurement.bottomEdgeEnergy,
    );
    let averagedScaleY = TextVerticalCalibration.averageWinners(topWinner, bottomWinner, baseScaleY);
    this._scaleYByKey.set(cacheKey, averagedScaleY);
    this.logCalibration(cacheKey, averagedScaleY, false, {
      baseScaleY,
      maximumExplorationScaleY: maxScaleY,
      topWinnerScaleY: topWinner,
      bottomWinnerScaleY: bottomWinner,
    });
    return averagedScaleY;
  }
  createDownscaleTransform(baselineY, baselineShift, renderScale, scaleY) {
    let clampedScale = Math.max(1, renderScale);
    let inverseScale = 1 / clampedScale;
    let difference = TextVerticalCalibration.positiveDifference(baselineY, baselineShift);
    return {
      scaleX: inverseScale,
      scaleY,
      offsetY: TextVerticalCalibration.computeProbeOffsetY(difference, clampedScale, scaleY),
    };
  }
  static analyzeProbeImage(image) {
    let bottomInkRow = TextVerticalCalibration.findBottomInkRow(image);
    if (bottomInkRow < 0) return null;
    let strongestRowSpan = TextVerticalCalibration.findStrongestRowSpan(
      image,
      bottomInkRow,
      TextVerticalCalibration.STRONG_INK_THRESHOLD,
    );
    if (strongestRowSpan == null) return null;
    let probeColumn = Math.trunc((strongestRowSpan.start + strongestRowSpan.end) / 2);
    let bottomY = TextVerticalCalibration.scanColumnForInk(
      image,
      probeColumn,
      image.height - 1,
      -1,
      TextVerticalCalibration.STRONG_INK_THRESHOLD,
    );
    let topY = TextVerticalCalibration.scanColumnForInk(
      image,
      probeColumn,
      0,
      1,
      TextVerticalCalibration.WEAK_INK_THRESHOLD,
    );
    if (bottomY < 0 || topY < 0 || topY >= bottomY) return null;
    let edgeRows = Math.floor((bottomY - topY + 1) / 2);
    if (edgeRows <= 0) return null;
    let topEdgeEnd = topY + edgeRows - 1;
    let bottomEdgeStart = bottomY - edgeRows + 1;
    let inkCenterY = (topEdgeEnd + bottomEdgeStart) / 2;
    let topSum = 0;
    let bottomSum = 0;
    for (let i = 0; i < edgeRows; i++) {
      let topLuminance = TextVerticalCalibration.luminanceAt(image, probeColumn, topY + i);
      let bottomLuminance = TextVerticalCalibration.luminanceAt(image, probeColumn, bottomY - i);
      topSum += topLuminance * topLuminance;
      bottomSum += bottomLuminance * bottomLuminance;
    }
    let topEdgeEnergy = topSum / edgeRows;
    let bottomEdgeEnergy = bottomSum / edgeRows;
    return {
      probeColumn,
      topY,
      bottomY,
      inkCenterY,
      edgeRows,
      topEdgeEnergy,
      bottomEdgeEnergy,
      score: -((topEdgeEnergy + bottomEdgeEnergy) / 2),
    };
  }
  static positiveDifference(minuend, subtrahend) {
    let clampedMinuend = Math.max(0, minuend);
    let clampedSubtrahend = Math.max(0, subtrahend);
    return Math.max(0, clampedMinuend - clampedSubtrahend);
  }
  static computeProbeOffsetY(difference, renderScale, scaleY) {
    let scale = Math.max(1, renderScale);
    let offset = Math.max(0, (difference * scale) / scale);
    return offset - offset * scale * scaleY;
  }
  static inverseScale(renderScale) {
    return 1 / Math.max(1, renderScale);
  }
  static maxExplorationScaleY(measurement, baseScaleY) {
    let inkHeight = measurement == null ? 0 : Math.max(0, measurement.bottomY - measurement.topY + 1);
    let safeBaseScale = Math.max(Number.EPSILON, baseScaleY);
    return inkHeight <= 0
      ? safeBaseScale * TextVerticalCalibration.MAX_EXPLORATION_FACTOR
      : safeBaseScale * ((inkHeight + 1) / inkHeight);
  }
  probeScaleY(options, scaleY, baselineShift = null) {
    let image = this.renderProbeImage(options, scaleY, baselineShift);
    return image == null ? null : TextVerticalCalibration.analyzeProbeImage(image);
  }
  renderProbeImage(options, scaleY, baselineShiftOverride) {
    let glyphMetrics = TextVerticalCalibration.measureProbeGlyph(options.font);
    let paddingX = TextVerticalCalibration.probePaddingX(options.fontSize);
    let paddingY = TextVerticalCalibration.probePaddingY(options.fontSize);
    let width = Math.max(16, Math.ceil(glyphMetrics.width) + paddingX * 2);
    let height = Math.max(16, Math.ceil(glyphMetrics.ascent + glyphMetrics.descent) + paddingY * 2);
    let renderScale = Math.max(1, options.textRenderScale);
    let supersampleScale = Math.max(renderScale, options.supersampleScale);
    let canvasSurface = createCanvasSurface(
      Math.max(1, Math.ceil(width * supersampleScale)),
      Math.max(1, Math.ceil(height * supersampleScale)),
    );
    let canvasContext2d = getCanvasContext2d(canvasSurface);
    let renderSurface = createCanvasSurface(
      Math.max(1, Math.ceil(width * renderScale)),
      Math.max(1, Math.ceil(height * renderScale)),
    );
    let canvasContext2d2 = getCanvasContext2d(renderSurface);
    let baseSurface = createCanvasSurface(width, height);
    let canvasContext2d3 = getCanvasContext2d(baseSurface);
    if (
      canvasSurface == null ||
      canvasContext2d == null ||
      renderSurface == null ||
      canvasContext2d2 == null ||
      baseSurface == null ||
      canvasContext2d3 == null
    )
      return null;
    let glyphX = Math.max(paddingX, Math.round((width - glyphMetrics.width) / 2));
    let baselineY = paddingY + glyphMetrics.ascent;
    let baselineShift = Math.max(
      0,
      baselineShiftOverride ?? this._baselineShiftByKey.get(this.getCacheKey(options)) ?? 0,
    );
    let difference = TextVerticalCalibration.positiveDifference(baselineY, baselineShift);
    let scaledHeight = renderSurface.height * scaleY;
    let offsetY = TextVerticalCalibration.computeProbeOffsetY(difference, renderScale, scaleY);
    canvasContext2d.setTransform(1, 0, 0, 1, 0, 0);
    canvasContext2d.clearRect(0, 0, canvasSurface.width, canvasSurface.height);
    canvasContext2d.fillStyle = "#000000";
    canvasContext2d.fillRect(0, 0, canvasSurface.width, canvasSurface.height);
    canvasContext2d.setTransform(supersampleScale, 0, 0, supersampleScale, 0, 0);
    canvasContext2d.textBaseline = "alphabetic";
    canvasContext2d.font = options.font;
    canvasContext2d.fillStyle = "#ffffff";
    canvasContext2d.fillText(TextVerticalCalibration.PROBE_GLYPH, glyphX, baselineY);
    canvasContext2d2.setTransform(1, 0, 0, 1, 0, 0);
    canvasContext2d2.clearRect(0, 0, renderSurface.width, renderSurface.height);
    canvasContext2d2.fillStyle = "#000000";
    canvasContext2d2.fillRect(0, 0, renderSurface.width, renderSurface.height);
    canvasContext2d2.imageSmoothingEnabled = true;
    canvasContext2d2.imageSmoothingQuality = "high";
    canvasContext2d2.drawImage(canvasSurface, 0, 0, renderSurface.width, renderSurface.height);
    canvasContext2d3.setTransform(1, 0, 0, 1, 0, 0);
    canvasContext2d3.clearRect(0, 0, width, height);
    canvasContext2d3.fillStyle = "#000000";
    canvasContext2d3.fillRect(0, 0, width, height);
    canvasContext2d3.imageSmoothingEnabled = true;
    canvasContext2d3.imageSmoothingQuality = "high";
    canvasContext2d3.drawImage(renderSurface, 0, offsetY, width, scaledHeight);
    return canvasContext2d3.getImageData(0, 0, width, height);
  }
  static measureProbeGlyph(font) {
    let measureContext = TextVerticalCalibration._measureContext;
    if (measureContext == null) return { width: 12, ascent: 9, descent: 3 };
    measureContext.font = font;
    let textMetrics = measureContext.measureText(TextVerticalCalibration.PROBE_GLYPH);
    return {
      width: Math.max(1, textMetrics.width),
      ascent: Math.max(1, textMetrics.actualBoundingBoxAscent ?? textMetrics.fontBoundingBoxAscent ?? 9),
      descent: Math.max(1, textMetrics.actualBoundingBoxDescent ?? textMetrics.fontBoundingBoxDescent ?? 3),
    };
  }
  storeBaselineShift(cacheKey, options, probe) {
    if (!this._baselineShiftByKey.has(cacheKey)) {
      this._baselineShiftByKey.set(cacheKey, this.computeBaselineShift(options, probe));
    }
  }
  computeBaselineShift(options, probe) {
    if (probe == null) return 0;
    let glyphMetrics = TextVerticalCalibration.measureProbeGlyph(options.font);
    let expectedCenterY = TextVerticalCalibration.probePaddingY(options.fontSize) + glyphMetrics.ascent;
    return Math.max(0, expectedCenterY - probe.inkCenterY);
  }
  static findBottomInkRow(image) {
    for (let i = image.height - 1; i >= 0; i--)
      if (TextVerticalCalibration.findStrongestRowSpan(image, i, TextVerticalCalibration.STRONG_INK_THRESHOLD) != null)
        return i;
    return -1;
  }
  static findStrongestRowSpan(image, row, threshold) {
    let strongest = null;
    let spanStart = -1;
    let strength = 0;
    for (let i = 0; i < image.width; i++) {
      let luminance = TextVerticalCalibration.luminanceAt(image, i, row);
      if (luminance > threshold) {
        if (spanStart < 0) {
          spanStart = i;
          strength = 0;
        }
        strength += luminance;
        continue;
      }
      if (spanStart >= 0) {
        let span = { start: spanStart, end: i - 1, strength };
        if (strongest == null || span.strength > strongest.strength) {
          strongest = span;
        }
        spanStart = -1;
        strength = 0;
      }
    }
    if (spanStart >= 0) {
      let tailSpan = { start: spanStart, end: image.width - 1, strength };
      if (strongest == null || tailSpan.strength > strongest.strength) {
        strongest = tailSpan;
      }
    }
    return strongest;
  }
  static scanColumnForInk(image, column, startRow, step, threshold) {
    for (let row = startRow; row >= 0 && row < image.height; row += step)
      if (TextVerticalCalibration.luminanceAt(image, column, row) > threshold) return row;
    return -1;
  }
  static luminanceAt(image, x, y) {
    let index = (y * image.width + x) * 4;
    let red = image.data[index] ?? 0;
    let green = image.data[index + 1] ?? 0;
    let blue = image.data[index + 2] ?? 0;
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  }
  static probePaddingX(fontSize) {
    return Math.max(TextVerticalCalibration.MIN_PROBE_PADDING_X, Math.ceil(fontSize));
  }
  static probePaddingY(fontSize) {
    return Math.max(TextVerticalCalibration.MIN_PROBE_PADDING_Y, Math.ceil(fontSize * 2));
  }
  static sampleScaleRange(first, second, count) {
    let minScale = Math.min(first, second);
    let maxScale = Math.max(first, second);
    if (count <= 1 || Math.abs(maxScale - minScale) <= Number.EPSILON) return [minScale];
    let step = (maxScale - minScale) / (count - 1);
    let samples = [];
    for (let i = 0; i < count; i++) samples.push(minScale + step * i);
    return samples;
  }
  static narrowRangeAround(samples, index) {
    if (samples.length <= 1 || index < 0 || index >= samples.length) return null;
    let low = Math.max(0, index - 1);
    let high = Math.min(samples.length - 1, index + 1);
    if (low === high) {
      if (high < samples.length - 1) {
        high++;
      } else {
        if (low > 0) {
          low--;
        }
      }
    }
    return { start: samples[low], end: samples[high] };
  }
  static averageWinners(topWinner, bottomWinner, baseScale) {
    return topWinner == null && bottomWinner == null
      ? baseScale
      : topWinner == null
        ? (bottomWinner ?? baseScale)
        : bottomWinner == null
          ? topWinner
          : (topWinner + bottomWinner) / 2;
  }
  static searchBestScale(minScale, maxScale, measure, score) {
    let bestScale = null;
    let bestScore = Number.NEGATIVE_INFINITY;
    let low = minScale;
    let high = maxScale;
    for (let i = 0; i < TextVerticalCalibration.SEARCH_PASSES; i++) {
      let samples = TextVerticalCalibration.sampleScaleRange(low, high, TextVerticalCalibration.SEARCH_SAMPLES);
      let passBest = null;
      let passBestScore = Number.NEGATIVE_INFINITY;
      let passBestIndex = -1;
      for (let j = 0; j < samples.length; j++) {
        let sample = samples[j];
        let measurement = measure(sample);
        if (measurement == null) continue;
        let value = score(measurement);
        if (Number.isFinite(value)) {
          if (value > bestScore) {
            bestScore = value;
            bestScale = sample;
          }
          if (value > passBestScore) {
            passBestScore = value;
            passBest = sample;
            passBestIndex = j;
          }
        }
      }
      if (passBest == null || passBestIndex < 0 || samples.length <= 1) break;
      let range = TextVerticalCalibration.narrowRangeAround(samples, passBestIndex);
      if (range == null) break;
      low = range.start;
      high = range.end;
    }
    return bestScale;
  }
  static roundScaleKey(scale) {
    return Math.round(scale * 1e12) / 1e12;
  }
  logCalibration(cacheKey, scaleY, fromCache, details) {
    if (!(!TextVerticalCalibration.LOG_CALIBRATION || typeof console > "u")) {
      console.info("[FlashTextVerticalCalibration]", { cacheKey, scaleY, fromCache, ...details });
    }
  }
};
