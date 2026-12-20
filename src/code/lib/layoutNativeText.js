function layoutNativeText(i, e, t, r = true, a = 0, s = "left") {
  if (!Number.isSafeInteger(t) || t <= 0)
    throw new RangeError("the exact native layout currently requires integer size");
  if (typeof r != "boolean") throw new TypeError("useKerning must be boolean");
  if (s !== "left") return layoutNominalNativeText(i, e, t, r, a);
  if (i.swfFont.alignmentZones != null) return layoutZonedNativeText(i, e, t, r, a);
  if (a !== 0) throw new RangeError("native letterSpacing requires compiler-zoned fonts");
  let { emSquare: swfFont } = i.swfFont;
  let d = 0;
  let c = null;
  let f = [];
  for (let u = 0; u < e.length; u++) {
    let p = e.charCodeAt(u);
    let m = i.swfGlyphs.get(p);
    if (!m || m.advance == null)
      throw new RangeError(`DefineFont3 has no mapped glyph for U+${p.toString(16).padStart(4, "0")}`);
    if (r && c !== null) {
      d += i.kerning.get(`${c},${p}`) ?? 0;
    }
    let v = d * t;
    assertSafeRun(v);
    let w = Math.floor(v / swfFont);
    let I = v - w * swfFont;
    let C = roundRationalTiesEven(I * 8, swfFont);
    let W = C & 7;
    let T = w + (C >= 4 ? 1 : 0);
    f.push({
      codepoint: p,
      stringIndex: u,
      penUnits: d,
      penX: v / swfFont,
      phaseIndex: W,
      roundedPhase: C,
      anchorX: T,
      maskPenX: w + C / 8,
      hasInk: swfGlyphHasInk(i, m, p),
    });
    d += m.advance;
    c = p;
  }
  let l = d * t;
  assertSafeRun(l);
  let b = l / swfFont;
  let _ = Math.floor((l * 20) / swfFont) / 20;
  return { placements: f, rawTextWidth: b, textWidth: _, fieldWidth: _ + 4 };
}
__name(layoutNativeText, "layoutNativeText");
function layoutNominalNativeText(i, e, t, r, a) {
  a = roundTiesEven(finiteNumber(a, "letterSpacing") * 20) / 20;
  let s = 0;
  let o = 0;
  let d = [];
  for (let f = 0; f < e.length; f++) {
    let l = e.charCodeAt(f);
    let b = i.swfGlyphs.get(l);
    if (!b || b.advance == null)
      throw new RangeError(`DefineFont3 has no mapped glyph for U+${l.toString(16).padStart(4, "0")}`);
    let _ = roundToQuarterPixel(s);
    let u = Math.floor(_);
    let p = roundTiesEven((_ - u) * 8);
    d.push({
      codepoint: l,
      stringIndex: f,
      penX: Math.floor(s * 20) / 20,
      phaseIndex: p & 7,
      roundedPhase: p,
      anchorX: u + (p >= 4 ? 1 : 0),
      maskPenX: _,
      hasInk: swfGlyphHasInk(i, b, l),
    });
    let m = b.advance;
    if (r && f + 1 < e.length) {
      m += i.kerning.get(`${l},${e.charCodeAt(f + 1)}`) ?? 0;
    }
    let v = (m * t) / i.swfFont.emSquare + a;
    s += v;
    o += Math.floor(v * 20);
  }
  let c = o / 20;
  return { placements: d, rawTextWidth: s, textWidth: c, fieldWidth: c + 4 };
}
__name(layoutNominalNativeText, "layoutNominalNativeText");
function layoutZonedNativeText(i, e, t, r = true, a = 0) {
  if (!Number.isSafeInteger(t) || t <= 0)
    throw new RangeError("the exact native layout currently requires integer size");
  if (typeof r != "boolean") throw new TypeError("useKerning must be boolean");
  a = roundTiesEven(finiteNumber(a, "letterSpacing") * 20) / 20;
  let s = glyphAdvanceCache.get(i);
  if (!s) {
    s = new Map();
    glyphAdvanceCache.set(i, s);
  }
  let o = 0;
  let d = [];
  for (let l = 0; l < e.length; l++) {
    let b = e.charCodeAt(l);
    let _ = i.swfGlyphs.get(b);
    if (!_ || _.advance == null)
      throw new RangeError(`DefineFont3 has no mapped glyph for U+${b.toString(16).padStart(4, "0")}`);
    let u = Math.floor(o);
    let p = roundTiesEven((o - u) * 8);
    let m = p & 7;
    let v = u + p / 8;
    let w = u + (p >= 4 ? 1 : 0);
    let I = swfGlyphHasInk(i, _, b);
    d.push({
      codepoint: b,
      stringIndex: l,
      penX: o,
      phaseIndex: m,
      roundedPhase: p,
      anchorX: w,
      maskPenX: v,
      hasInk: I,
    });
    let C = t / 1024;
    let W = 0;
    if (I) {
      let k = `${b}:${t}:${v}`;
      let S = s.get(k);
      if (S) s.delete(k);
      else {
        let V = requireNativeGlyph(i, b);
        let z = deriveAir32AdvancedPixelSetup(V.imp1, { pointSize: t, fittedPenX: v + 0.5, fittedPenY: 0 });
        S = [z.normalizedScaleX, z.residualX];
      }
      s.set(k, S);
      if (s.size > maxAdvanceCacheEntries) {
        s.delete(s.keys().next().value);
      }
      C = S[0];
      W = S[1];
    }
    let T = _.advance;
    if (r && l + 1 < e.length) {
      let k = e.charCodeAt(l + 1);
      T += i.kerning.get(`${b},${k}`) ?? 0;
    }
    o += (T / 20) * C + W + a;
  }
  let c = o;
  let f = Math.floor(c * 20) / 20;
  return { placements: d, rawTextWidth: c, textWidth: f, fieldWidth: f + 4 };
}
__name(layoutZonedNativeText, "layoutZonedNativeText");
