var nativeFontBundleFormat = "air32-native-font-bundle-v1";
function prepareAir32NativeBundle(i) {
  if (!i || i.schemaVersion !== 1 || i.format !== nativeFontBundleFormat)
    throw new TypeError(`native bundle must use ${nativeFontBundleFormat}`);
  if (typeof i.fontKey != "string" || i.fontKey.length === 0)
    throw new TypeError("native bundle fontKey must be a non-empty string");
  if (!i.nativeProfile || !Array.isArray(i.nativeProfile.glyphs) || !i.swfFont || !Array.isArray(i.swfFont.glyphs))
    throw new TypeError("native bundle must contain nativeProfile and swfFont glyphs");
  if (i.fontSha256 != null && i.nativeProfile.fontSha256 != null && i.fontSha256 !== i.nativeProfile.fontSha256)
    throw new Error("native bundle font hash does not match its IMP1 profile");
  let e = new Set();
  for (let s of i.nativeProfile.glyphs) {
    if (!Number.isSafeInteger(s.codepoint) || e.has(s.codepoint))
      throw new Error("native bundle contains an invalid or duplicate codepoint");
    e.add(s.codepoint);
  }
  let t = new Set(i.swfFont.glyphs.map((s) => s.code));
  let r = [...e].filter((s) => !t.has(s));
  if (r.length) throw new Error(`DefineFont3 metrics are missing U+${r[0].toString(16).toUpperCase()}`);
  if (i.coverage?.codepointCount != null && i.coverage.codepointCount !== e.size)
    throw new Error("native bundle coverage count does not match its glyphs");
  if (i.coverage?.imp1GlyphCount != null && i.coverage.imp1GlyphCount !== e.size)
    throw new Error("native bundle IMP1 count does not match its glyphs");
  if (i.coverage?.metricGlyphCount != null && i.coverage.metricGlyphCount !== t.size)
    throw new Error("native bundle metric count does not match its glyphs");
  return {
    ...prepareAir32NativeFont(i.nativeProfile, i.swfFont),
    fontKey: i.fontKey,
    bundleMetadata: Object.freeze({
      schemaVersion: i.schemaVersion,
      format: i.format,
      fontKey: i.fontKey,
      fontSha256: i.fontSha256 ?? null,
      runtime: i.runtime ?? i.nativeProfile.runtime ?? null,
      coverage: i.coverage == null ? null : { ...i.coverage },
    }),
  };
}
__name(prepareAir32NativeBundle, "prepareAir32NativeBundle");
