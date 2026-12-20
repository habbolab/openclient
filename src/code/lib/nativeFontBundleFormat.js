var nativeFontBundleFormat = "air32-native-font-bundle-v1";
function prepareAir32NativeBundle(bundle) {
  if (!bundle || bundle.schemaVersion !== 1 || bundle.format !== nativeFontBundleFormat)
    throw new TypeError(`native bundle must use ${nativeFontBundleFormat}`);
  if (typeof bundle.fontKey != "string" || bundle.fontKey.length === 0)
    throw new TypeError("native bundle fontKey must be a non-empty string");
  if (
    !bundle.nativeProfile ||
    !Array.isArray(bundle.nativeProfile.glyphs) ||
    !bundle.swfFont ||
    !Array.isArray(bundle.swfFont.glyphs)
  )
    throw new TypeError("native bundle must contain nativeProfile and swfFont glyphs");
  if (
    bundle.fontSha256 != null &&
    bundle.nativeProfile.fontSha256 != null &&
    bundle.fontSha256 !== bundle.nativeProfile.fontSha256
  )
    throw new Error("native bundle font hash does not match its IMP1 profile");
  let codepoints = new Set();
  for (let glyph of bundle.nativeProfile.glyphs) {
    if (!Number.isSafeInteger(glyph.codepoint) || codepoints.has(glyph.codepoint))
      throw new Error("native bundle contains an invalid or duplicate codepoint");
    codepoints.add(glyph.codepoint);
  }
  let metricCodes = new Set(bundle.swfFont.glyphs.map((glyph) => glyph.code));
  let missing = [...codepoints].filter((codepoint) => !metricCodes.has(codepoint));
  if (missing.length) throw new Error(`DefineFont3 metrics are missing U+${missing[0].toString(16).toUpperCase()}`);
  if (bundle.coverage?.codepointCount != null && bundle.coverage.codepointCount !== codepoints.size)
    throw new Error("native bundle coverage count does not match its glyphs");
  if (bundle.coverage?.imp1GlyphCount != null && bundle.coverage.imp1GlyphCount !== codepoints.size)
    throw new Error("native bundle IMP1 count does not match its glyphs");
  if (bundle.coverage?.metricGlyphCount != null && bundle.coverage.metricGlyphCount !== metricCodes.size)
    throw new Error("native bundle metric count does not match its glyphs");
  return {
    ...prepareAir32NativeFont(bundle.nativeProfile, bundle.swfFont),
    fontKey: bundle.fontKey,
    bundleMetadata: Object.freeze({
      schemaVersion: bundle.schemaVersion,
      format: bundle.format,
      fontKey: bundle.fontKey,
      fontSha256: bundle.fontSha256 ?? null,
      runtime: bundle.runtime ?? bundle.nativeProfile.runtime ?? null,
      coverage: bundle.coverage == null ? null : { ...bundle.coverage },
    }),
  };
}
__name(prepareAir32NativeBundle, "prepareAir32NativeBundle");
