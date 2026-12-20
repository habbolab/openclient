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
function prepareAir32NativeFont(profileSource, swfFont) {
  let profile = profileSource?.glyphs instanceof Map ? profileSource : prepareAir32NativeProfile(profileSource);
  if (
    !swfFont ||
    !Number.isSafeInteger(swfFont.emSquare) ||
    !Array.isArray(swfFont.glyphs) ||
    !Array.isArray(swfFont.kerning)
  )
    throw new TypeError("swfFont must contain DefineFont3 emSquare, glyphs, and kerning");
  let map = new Map(
    swfFont.glyphs.map((glyph) => [
      glyph.code,
      { ...glyph, advance: glyph.advance == null ? glyph.advance : glyph.advance & 65535 },
    ]),
  );
  let kerningAdjustments = new Map(
    swfFont.kerning.map((kerningEntry) => [
      `${kerningEntry.leftCode},${kerningEntry.rightCode}`,
      kerningEntry.adjustment,
    ]),
  );
  return { profile, swfFont, swfGlyphs: map, kerning: kerningAdjustments };
}
__name(prepareAir32NativeFont, "prepareAir32NativeFont");
