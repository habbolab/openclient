var defaultNormalTextOptions = Object.freeze({
  antiAliasType: "advanced",
  gridFitType: "pixel",
  thickness: 0,
  sharpness: 0,
  kerning: true,
  stageQuality: "high",
  renderingPipeline: "direct",
  color: Object.freeze([0, 0, 0, 255]),
  background: Object.freeze([255, 255, 255, 255]),
  padding: 0,
});
var shadowDirectionOffsets = Object.freeze({
  "top-left": Object.freeze({ x: -1, y: -1 }),
  top: Object.freeze({ x: 0, y: -1 }),
  "top-right": Object.freeze({ x: 1, y: -1 }),
  left: Object.freeze({ x: -1, y: 0 }),
  right: Object.freeze({ x: 1, y: 0 }),
  "bottom-left": Object.freeze({ x: -1, y: 1 }),
  bottom: Object.freeze({ x: 0, y: 1 }),
  "bottom-right": Object.freeze({ x: 1, y: 1 }),
});
var maxCoverageCacheEntries = 8192;
var maxCoverageCacheBytes = 2 * 1024 * 1024;
var maxAdvanceCacheEntries = 8192;
var glyphCoverageCache = new WeakMap();
function prepareAir32NativeFont(i, e) {
  let t = i?.glyphs instanceof Map ? i : prepareAir32NativeProfile(i);
  if (!e || !Number.isSafeInteger(e.emSquare) || !Array.isArray(e.glyphs) || !Array.isArray(e.kerning))
    throw new TypeError("swfFont must contain DefineFont3 emSquare, glyphs, and kerning");
  let map = new Map(
    e.glyphs.map((s) => [s.code, { ...s, advance: s.advance == null ? s.advance : s.advance & 65535 }]),
  );
  let map2 = new Map(e.kerning.map((s) => [`${s.leftCode},${s.rightCode}`, s.adjustment]));
  return { profile: t, swfFont: e, swfGlyphs: map, kerning: map2 };
}
__name(prepareAir32NativeFont, "prepareAir32NativeFont");
