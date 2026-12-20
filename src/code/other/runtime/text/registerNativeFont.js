var nativeFontsByKey = new Map();
var nativeTextSurfaces = new Map();
var nativeTextSurfaceBytes = 0;
var nativeFontRevision = 0;
var NATIVE_TEXT_SURFACE_MAX_BYTES = 4 * 1024 * 1024;
var NATIVE_TEXT_SURFACE_MAX_ENTRIES = 256;
function registerNativeFont(family, weight, style, bundle) {
  let nativeFont = prepareAir32NativeBundle(bundle);
  nativeFontsByKey.set(createFontKey(family, weight, style), {
    font: nativeFont,
    renderer: new Air32NativeTextRenderer(nativeFont),
    rasterCache: { entries: new Map(), bytes: 0 },
  });
  clearNativeTextSurfaces();
}
__name(registerNativeFont, "registerNativeFont");
