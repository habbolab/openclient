async function ensureWindowFontsLoaded() {
  if (windowFontsLoadPromise != null) return windowFontsLoadPromise;
  windowFontsLoadPromise = loadWindowFonts();
  try {
    await windowFontsLoadPromise;
  } catch (i) {
    throw ((windowFontsLoadPromise = null), i);
  }
}
__name(ensureWindowFontsLoaded, "ensureWindowFontsLoaded");
