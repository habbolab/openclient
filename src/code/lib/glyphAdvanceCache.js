var glyphAdvanceCache = new WeakMap();
function layoutNormalText(i, e, t, r = true) {
  if (!Number.isSafeInteger(t) || t <= 0)
    throw new RangeError("the exact native layout currently requires integer size");
  if (typeof r != "boolean") throw new TypeError("useKerning must be boolean");
  let { emSquare: swfFont } = i.swfFont;
  let s = 0;
  let o = 0;
  let d = [];
  for (let f = 0; f < e.length; f++) {
    let l = e.charCodeAt(f);
    let b = i.swfGlyphs.get(l);
    if (!b || b.advance == null)
      throw new RangeError(`DefineFont3 has no mapped glyph for U+${l.toString(16).padStart(4, "0")}`);
    d.push({
      codepoint: l,
      stringIndex: f,
      penTwips: s,
      penX: s / 20,
      maskPenX: roundToQuarterPixel(s / 20),
      hasInk: swfGlyphHasInk(i, b, l),
    });
    let _ = b.advance;
    if (r && f + 1 < e.length) {
      let m = e.charCodeAt(f + 1);
      _ += i.kerning.get(`${l},${m}`) ?? 0;
    }
    let u = _ * t * 20;
    let p = _ * t;
    assertSafeRun(u);
    assertSafeRun(p);
    s += Math.floor(u / swfFont);
    o += p;
    assertSafeRun(s);
    assertSafeRun(o);
  }
  let c = s / 20;
  return { placements: d, rawTextWidth: o / swfFont, textWidth: c, fieldWidth: c + 4 };
}
__name(layoutNormalText, "layoutNormalText");
function resolveOptions(i) {
  let antiAliasType = i.antiAliasType ?? defaultNormalTextOptions.antiAliasType;
  let gridFitType = i.gridFitType ?? defaultNormalTextOptions.gridFitType;
  if (
    !(antiAliasType === "normal"
      ? gridFitType === "none" || gridFitType === "pixel" || gridFitType === "subpixel"
      : antiAliasType === "advanced" && gridFitType === "pixel")
  )
    throw new RangeError(
      `unsupported AIR mode ${antiAliasType} + ${gridFitType}; the native path supports advanced + pixel and line-only normal text`,
    );
  let s = finiteNumber(i.letterSpacing ?? 0, "letterSpacing");
  if (antiAliasType === "normal" && s !== 0) throw new RangeError("native letterSpacing requires advanced text");
  let size = i.size;
  if (!Number.isFinite(size)) throw new TypeError("configuration.size is required");
  let renderingPipeline = i.renderingPipeline ?? defaultNormalTextOptions.renderingPipeline;
  if (renderingPipeline !== "direct" && renderingPipeline !== "habbo-retained")
    throw new RangeError("renderingPipeline must be direct or habbo-retained");
  let stageQuality = i.stageQuality ?? defaultNormalTextOptions.stageQuality;
  if (stageQuality !== "high" && stageQuality !== "low") throw new RangeError("stageQuality must be high or low");
  let fontStyle = i.fontStyle ?? "normal";
  if (fontStyle !== "normal" && fontStyle !== "italic") throw new RangeError("fontStyle must be normal or italic");
  let kerning = i.kerning ?? defaultNormalTextOptions.kerning;
  if (typeof kerning != "boolean") throw new TypeError("kerning must be boolean");
  let textAlign = i.textAlign ?? "left";
  if (!["left", "center", "right"].includes(textAlign)) throw new RangeError("textAlign must be left, center or right");
  let padding = i.padding ?? defaultNormalTextOptions.padding;
  if (!Number.isSafeInteger(padding) || padding < 0) throw new RangeError("padding must be a non-negative integer");
  let u = normalizeTextColor(i.color ?? defaultNormalTextOptions.color, i.alpha);
  let colorTransform = i.colorTransform;
  let m;
  let v;
  if (colorTransform) {
    let T = __name((k) => Math.max(0, Math.min(255, Math.trunc(k))), "clamp");
    v = [
      T(u[0] * colorTransform.redMultiplier + colorTransform.redOffset),
      T(u[1] * colorTransform.greenMultiplier + colorTransform.greenOffset),
      T(u[2] * colorTransform.blueMultiplier + colorTransform.blueOffset),
      T(u[3] * colorTransform.alphaMultiplier + colorTransform.alphaOffset),
    ];
    m = [...v];
    m[3] = quantizeAir32AlphaMultiplier(v[3] / 255);
  }
  if ((i.backgroundAlpha ?? 1) !== 1)
    throw new RangeError("native translucent backgrounds require an AIR grayscale alpha-mask plane");
  let w = normalizeOpaqueColor(i.background ?? defaultNormalTextOptions.background, "background");
  let textDecoration = i.textDecoration ?? null;
  if (textDecoration !== null && textDecoration !== "underline")
    throw new RangeError("textDecoration must be underline or null");
  let C = textDecoration === "underline";
  let W = resolveHabboEtching(i.etchingColor, i.etchingPosition);
  if ((C || W) && renderingPipeline !== "habbo-retained")
    throw new RangeError("textDecoration and etching require renderingPipeline=habbo-retained");
  if ((C || W) && antiAliasType !== "advanced")
    throw new RangeError("Habbo skin effects are currently exact for ADVANCED text only");
  return {
    antiAliasType,
    gridFitType,
    thickness: finiteNumber(i.thickness ?? 0, "thickness"),
    sharpness: finiteNumber(i.sharpness ?? 0, "sharpness"),
    kerning,
    textAlign,
    letterSpacing: s,
    stageQuality,
    fontStyle,
    renderingPipeline,
    size,
    padding,
    color: u,
    background: w,
    transformedGlyphColor: m,
    transformedLineColor: v,
    target: i.target,
    rasterCache: i.rasterCache,
    underline: C,
    etching: W,
  };
}
__name(resolveOptions, "resolveOptions");
function resolveHabboEtching(i, e) {
  if (i == null) {
    if (e != null) throw new RangeError("etchingPosition requires etchingColor");
    return null;
  }
  let t = normalizeArgbColor(i, "etchingColor");
  let r = t >>> 24;
  if (r === 0) return null;
  let a = e ?? "bottom";
  let s = shadowDirectionOffsets[a];
  if (!s) throw new RangeError(`unsupported etchingPosition ${JSON.stringify(a)}`);
  let o = (t >>> 16) & 255;
  let d = (t >>> 8) & 255;
  let c = t & 255;
  return {
    argb: t,
    position: a,
    offset: s,
    glyphColor: [o, d, c, quantizeAir32AlphaMultiplier(r / 255)],
    lineColor: [o, d, c, r],
  };
}
__name(resolveHabboEtching, "resolveHabboEtching");
function resolveLineMetrics(i, e, t = false, r = "high") {
  let a = floorToTwips((i.metrics.ascent * e) / i.emSquare);
  let s = floorToTwips((i.metrics.descent * e) / i.emSquare);
  let o = a + s;
  return {
    size: e,
    ascent: a,
    descent: s,
    leading: 0,
    textHeight: o,
    fieldHeight: o + 4,
    baseline: t ? (r === "low" ? roundTiesEven(a + 2) : roundToQuarterPixel(a + 2)) : roundTiesEven(a + 2),
  };
}
__name(resolveLineMetrics, "resolveLineMetrics");
function rasterizeNormalRun(i, e, t, r, a, s) {
  let uint16Array = new Uint16Array(a * s);
  let d = r.padding + t.baseline;
  for (let c of e.placements) {
    if (!c.hasInk) continue;
    let f = requireNativeGlyph(i, c.codepoint);
    rasterizeAir32NormalImp1(f.imp1, {
      sampleMasks: uint16Array,
      width: a,
      height: s,
      originX: r.padding + 2 + c.maskPenX,
      baselineY: d,
      size: t.size,
      emSquare: i.swfFont.emSquare,
    });
  }
  return uint16Array;
}
__name(rasterizeNormalRun, "rasterizeNormalRun");
function rasterizeLowNormalRun(i, e, t, r, a, s) {
  let uint8Array = new Uint8Array(a * s);
  let d = r.padding + t.baseline;
  for (let c of e.placements) {
    if (!c.hasInk) continue;
    let f = requireNativeGlyph(i, c.codepoint);
    rasterizeAirLowNormalImp1(f.imp1, {
      coverage: uint8Array,
      width: a,
      height: s,
      originX: r.padding + 2 + roundTiesEven(c.penX),
      baselineY: d,
      size: t.size,
      emSquare: i.swfFont.emSquare,
    });
  }
  return uint8Array;
}
__name(rasterizeLowNormalRun, "rasterizeLowNormalRun");
function compositeNormalCoverage(i, e, t) {
  if (t[3] !== 255) throw new RangeError("exact AIR32 NORMAL compositing currently requires opaque text");
  for (let r = 0; r < i.length; r++) {
    let a = i[r];
    if (a === 0) continue;
    let s = normalSampleCountToDensity(normalSampleMaskCount(a));
    let o = r * 4;
    for (let j = 0; j < 3; j++) e[o + j] = blendNormalOpaqueComponent(e[o + j], t[j], s);
  }
}
__name(compositeNormalCoverage, "compositeNormalCoverage");
function compositeNormalRetainedCoverage(i, e, t) {
  if (t[3] !== 255) throw new RangeError("exact AIR32 NORMAL retained rendering requires opaque text");
  for (let r = 0; r < i.length; r++) {
    let a = i[r];
    if (a === 0) continue;
    let s = normalSampleCountToDensity(normalSampleMaskCount(a));
    setAir32NormalRetainedCoverage(e, r * 4, t, s);
  }
}
__name(compositeNormalRetainedCoverage, "compositeNormalRetainedCoverage");
function compositeLowNormalCoverage(i, e, t) {
  requireOpaqueNormalForeground(t, "LOW NORMAL");
  for (let r = 0; r < i.length; r++) {
    if (i[r] === 0) continue;
    let a = r * 4;
    e[a] = t[0];
    e[a + 1] = t[1];
    e[a + 2] = t[2];
  }
}
__name(compositeLowNormalCoverage, "compositeLowNormalCoverage");
function compositeLowNormalRetainedCoverage(i, e, t) {
  requireOpaqueNormalForeground(t, "LOW NORMAL retained");
  for (let r = 0; r < i.length; r++)
    if (i[r] !== 0) {
      setAir32NormalRetainedCoverage(e, r * 4, t, 255);
    }
}
__name(compositeLowNormalRetainedCoverage, "compositeLowNormalRetainedCoverage");
function requireOpaqueNormalForeground(i, e) {
  if (i[3] !== 255) throw new RangeError(`exact AIR ${e} rendering requires opaque text`);
}
__name(requireOpaqueNormalForeground, "requireOpaqueNormalForeground");
function lowNormalItalicOverhang(i) {
  return Math.floor(i * 0.8) / 2;
}
__name(lowNormalItalicOverhang, "lowNormalItalicOverhang");
function air51AdvancedItalicOverhang(i) {
  let e = i * Math.fround(0.28) + Math.fround(1.04);
  return Math.floor(e * 20) / 20;
}
__name(air51AdvancedItalicOverhang, "air51AdvancedItalicOverhang");
function blendNormalOpaqueComponent(i, e, t) {
  if (t === 255) return e;
  let r = e - i;
  let a = (Math.abs(r) * t) / 256;
  return i + Math.sign(r) * Math.ceil(a);
}
__name(blendNormalOpaqueComponent, "blendNormalOpaqueComponent");
function requireNativeGlyph(i, e) {
  let t = i.profile.glyphs.get(e);
  if (!t) throw new RangeError(`native profile has no rendered IMP1 glyph for U+${e.toString(16).padStart(4, "0")}`);
  return t;
}
__name(requireNativeGlyph, "requireNativeGlyph");
function swfGlyphHasInk(i, e, t) {
  return (
    e.hasInk ??
    (i.profile.glyphs.has(t) ||
      e.shape?.contours?.length > 0 ||
      e.bounds?.xMin !== e.bounds?.xMax ||
      e.bounds?.yMin !== e.bounds?.yMax)
  );
}
__name(swfGlyphHasInk, "swfGlyphHasInk");
function prepareOccurrence(i, e, t, r, a) {
  let s = r + 2 + e.maskPenX + 0.5;
  let o = -(r + t.baseline);
  return {
    setup: deriveAir32AdvancedPixelSetup(i.imp1, {
      pointSize: t.size,
      gridFitType: a === "left" ? "pixel" : "subpixel",
      fittedPenX: s,
      fittedPenY: o,
    }),
    deviceAnchorX: r + 2 + e.anchorX,
    deviceAnchorY: r + t.baseline,
  };
}
__name(prepareOccurrence, "prepareOccurrence");
function prepareRetainedOccurrence(i, e, t, r, a) {
  let s = r + 2 + e.maskPenX + 0.5;
  let o = -(r + t.baseline);
  return {
    setup: deriveAir32AdvancedRetainedSetup(i.imp1, {
      pointSize: t.size,
      gridFitType: a === "left" ? "pixel" : "subpixel",
      fittedPenX: s,
      fittedPenY: o,
    }),
    deviceAnchorX: r + 2 + e.anchorX,
    deviceAnchorY: r + t.baseline,
  };
}
__name(prepareRetainedOccurrence, "prepareRetainedOccurrence");
function rasterizeOccurrence(i, e, t) {
  let fround = Math.fround;
  return {
    ...rasterizeAir32Imp1(i.imp1, {
      width: e.width,
      height: e.height,
      rowStride: e.rowStride,
      matrix: e.matrix,
      outsideCutoff: fround(t.outside),
      insideCutoff: fround(t.inside),
      useColorReduction: true,
      colorReductionAmount: 0.5,
    }),
    originX: e.originX,
    originY: e.originY,
    matrix: e.matrix,
    setup: e,
  };
}
__name(rasterizeOccurrence, "rasterizeOccurrence");
function rasterizeRetainedOccurrence(i, e, t) {
  let r = Math.fround(t.outside);
  let a = Math.fround(t.inside);
  let s = air32FlattenedPathToLines(air32TransformAndFlattenImp1(i.imp1, e.matrix));
  let o = rasterizeAir32GrayscaleAdfDistances(s, {
    width: e.width,
    height: e.height,
    outsideCutoff: r,
    insideCutoff: a,
  });
  let uint8Array = new Uint8Array(o.values.length);
  for (let i = 0; i < uint8Array.length; i++) {
    let f = o.values[i];
    uint8Array[i] = f < r ? 0 : f >= a || r === a ? 255 : Math.trunc((255 * (f - r)) / (a - r));
  }
  return { width: e.width, height: e.height, coverage: uint8Array, originX: e.originX, originY: e.originY };
}
__name(rasterizeRetainedOccurrence, "rasterizeRetainedOccurrence");
function renderAdvancedRetainedPass(i, e, t, r, a, s, o, d, c, f, l, b) {
  let _ = premultiplyAir32Color(c);
  if (b) {
    compositeRetainedUnderline(
      o,
      a,
      s,
      r.padding + 2 + f,
      r.padding + t.baseline + 1 + l,
      i.swfFont.alignmentZones == null ? Math.floor(e.rawTextWidth * 4) / 4 : Math.ceil(e.rawTextWidth),
      b,
    );
  }
  for (let u of e.placements) {
    if (!u.hasInk) continue;
    let rasterCache = r.rasterCache;
    let m = rasterCache
      ? JSON.stringify([u.codepoint, t.size, t.baseline, r.padding, u.maskPenX, r.textAlign, d.outside, d.inside])
      : null;
    let v = rasterCache?.entries.get(m);
    if (v) {
      rasterCache.entries.delete(m);
      rasterCache.entries.set(m, v);
    } else {
      let w = requireNativeGlyph(i, u.codepoint);
      let I = prepareRetainedOccurrence(w, u, t, r.padding, r.textAlign);
      let C = rasterCache ? glyphCoverageCache.get(i) : null;
      if (rasterCache && !C) {
        C = { entries: new Map(), bytes: 0 };
        glyphCoverageCache.set(i, C);
      }
      let W = C ? air32GlyphRasterKey(u.codepoint, I.setup, [Math.fround(d.outside), Math.fround(d.inside)]) : null;
      let T = C?.entries.get(W);
      if (T) {
        C.entries.delete(W);
        C.entries.set(W, T);
      } else {
        let k = rasterizeRetainedOccurrence(w, I.setup, d);
        T = { width: k.width, height: k.height, coverage: k.coverage };
        if (C && T.coverage.byteLength <= 512 * 1024)
          for (C.entries.set(W, T), C.bytes += T.coverage.byteLength; C.entries.size > 4096 || C.bytes > 512 * 1024;) {
            let [value, value2] = C.entries.entries().next().value;
            C.entries.delete(value);
            C.bytes -= value2.coverage.byteLength;
          }
      }
      v = { ...T, originX: I.setup.originX, originY: I.setup.originY };
      if (rasterCache && v.coverage.byteLength <= maxCoverageCacheBytes)
        for (
          rasterCache.entries.set(m, v), rasterCache.bytes += v.coverage.byteLength;
          rasterCache.entries.size > maxCoverageCacheEntries || rasterCache.bytes > maxCoverageCacheBytes;
        ) {
          let [value, value2] = rasterCache.entries.entries().next().value;
          rasterCache.entries.delete(value);
          rasterCache.bytes -= value2.coverage.byteLength;
        }
    }
    compositeRetainedNativeGlyph(v, o, a, s, v.originX + f, v.originY + l, _);
  }
}
__name(renderAdvancedRetainedPass, "renderAdvancedRetainedPass");
function compositeRetainedUnderline(i, e, t, r, a, s, o) {
  if (a < 0 || a >= t || s <= 0) return;
  let d = Math.floor(s);
  for (let b = 0; b < d; b++) {
    let _ = r + b;
    if (_ < 0 || _ >= e) continue;
    let u = (a * e + _) * 4;
    if (o[3] === 255) {
      i[u] = o[0];
      i[u + 1] = o[1];
      i[u + 2] = o[2];
      i[u + 3] = 255;
    } else {
      compositeAir32RetainedCoverage(i, u, o, 255);
    }
  }
  let c = s - d;
  if (c <= 0) return;
  let f = r + d;
  if (f < 0 || f >= e) return;
  let l = Math.round(c * 256);
  compositeAir32RetainedCoverage(i, (a * e + f) * 4, o, l);
}
__name(compositeRetainedUnderline, "compositeRetainedUnderline");
function glyphRunCacheKey(i, e, t, r) {
  return [
    i,
    e,
    t.horizontalGrid,
    ...t.nativeKeyWords,
    float32Bits(Math.fround(r.outside)),
    float32Bits(Math.fround(r.inside)),
  ].join(":");
}
__name(glyphRunCacheKey, "glyphRunCacheKey");
function compositeNativeGlyph(i, e, t, r, a, s, o) {
  let d = premultiplyAir32Color(o);
  let c = d[3];
  for (let f = 0; f < i.height; f++) {
    let l = s + f;
    if (l < 0 || l >= r) continue;
    let b = i.height - 1 - f;
    for (let j = 0; j < i.width; j++) {
      let u = a + j;
      if (u < 0 || u >= t) continue;
      let p = b * i.rowStride + j * 4;
      let m = [i.pixels[p + 2], i.pixels[p + 1], i.pixels[p]];
      if ((m[0] | m[1] | m[2]) === 0) continue;
      let v = (l * t + u) * 4;
      for (let k = 0; k < 3; k++) e[v + k] = blendAir32Component(e[v + k], d[k], c, m[k]);
    }
  }
}
__name(compositeNativeGlyph, "compositeNativeGlyph");
function compositeRetainedNativeGlyph(i, e, t, r, a, s, o) {
  let [d, c, f, l] = o;
  let b = Math.max(0, -a);
  let _ = Math.min(i.width, t - a);
  let u = Math.max(0, -s);
  let p = Math.min(i.height, r - s);
  for (let m = u; m < p; m++) {
    let v = s + m;
    let I = (i.height - 1 - m) * i.width + b;
    let C = (v * t + a + b) * 4;
    for (let W = b; W < _; W++, I++, C += 4) {
      let T = i.coverage[I];
      if (T === 0) continue;
      let k = e[C];
      let S = e[C + 1];
      let V = e[C + 2];
      let z = e[C + 3];
      e[C] = k + (((d - ((k * l) >> 8)) * T) >> 8);
      e[C + 1] = S + (((c - ((S * l) >> 8)) * T) >> 8);
      e[C + 2] = V + (((f - ((V * l) >> 8)) * T) >> 8);
      e[C + 3] = z + (((l - ((z * l) >> 8)) * T) >> 8);
    }
  }
}
__name(compositeRetainedNativeGlyph, "compositeRetainedNativeGlyph");
function normalizeTextColor(i, e) {
  let t;
  if (Number.isSafeInteger(i) && i >= 0 && i <= 16777215) t = [i >>> 16, (i >>> 8) & 255, i & 255, 255];
  else if (
    (Array.isArray(i) || ArrayBuffer.isView(i)) &&
    i.length === 4 &&
    [...i].every((r) => Number.isInteger(r) && r >= 0 && r <= 255)
  )
    t = [...i];
  else throw new RangeError("color must be a 24-bit integer or RGBA bytes");
  if (e !== void 0) {
    if (!Number.isFinite(e) || e < 0 || e > 1) throw new RangeError("alpha must be from 0 through 1");
    t[3] = quantizeAir32AlphaMultiplier(e);
  }
  return t;
}
__name(normalizeTextColor, "normalizeTextColor");
function normalizeArgbColor(i, e) {
  let t = i;
  if (typeof t == "string") {
    let r = /^#?([0-9a-f]{8})$/i.exec(t);
    if (!r) throw new RangeError(`${e} must be an 8-digit ARGB color`);
    t = Number.parseInt(r[1], 16);
  }
  if (!Number.isSafeInteger(t) || t < 0 || t > 4294967295)
    throw new RangeError(`${e} must be an unsigned 32-bit ARGB color`);
  return t >>> 0;
}
__name(normalizeArgbColor, "normalizeArgbColor");
function fillOpaque(i, e) {
  for (let t = 0; t < i.length; t += 4) {
    i[t] = e[0];
    i[t + 1] = e[1];
    i[t + 2] = e[2];
    i[t + 3] = 255;
  }
}
__name(fillOpaque, "fillOpaque");
function normalizeOpaqueColor(i, e) {
  if (Number.isSafeInteger(i) && i >= 0 && i <= 16777215) return [i >>> 16, (i >>> 8) & 255, i & 255, 255];
  if (
    (!Array.isArray(i) && !ArrayBuffer.isView(i)) ||
    i.length !== 4 ||
    [...i].some((t) => !Number.isInteger(t) || t < 0 || t > 255)
  )
    throw new RangeError(`${e} must be a 24-bit integer or RGBA bytes`);
  if (i[3] !== 255) throw new RangeError(`${e} must be opaque in the current native profile`);
  return [...i];
}
__name(normalizeOpaqueColor, "normalizeOpaqueColor");
function floorToTwips(i) {
  return Math.floor(i * 20) / 20;
}
__name(floorToTwips, "floorToTwips");
function roundToQuarterPixel(i) {
  return Math.round(i * 4) / 4;
}
__name(roundToQuarterPixel, "roundToQuarterPixel");
function finiteNumber(i, e) {
  if (!Number.isFinite(i)) throw new TypeError(`${e} must be finite`);
  return i;
}
__name(finiteNumber, "finiteNumber");
function assertSafeRun(i) {
  if (!Number.isSafeInteger(i)) throw new RangeError("text run is too long for exact DefineFont3 layout");
}
__name(assertSafeRun, "assertSafeRun");
