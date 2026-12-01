var nativeFontsByKey = new Map();
var nativeTextSurfaces = new Map();
var nativeTextSurfaceBytes = 0;
var nativeFontRevision = 0;
var NATIVE_TEXT_SURFACE_MAX_BYTES = 4 * 1024 * 1024;
var NATIVE_TEXT_SURFACE_MAX_ENTRIES = 256;
function registerNativeFont(i, e, t, r) {
  let a = prepareAir32NativeBundle(r);
  nativeFontsByKey.set(createFontKey(i, e, t), {
    font: a,
    renderer: new Air32NativeTextRenderer(a),
    rasterCache: { entries: new Map(), bytes: 0 },
  });
  clearNativeTextSurfaces();
}
__name(registerNativeFont, "registerNativeFont");
