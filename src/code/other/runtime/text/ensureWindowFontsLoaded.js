async function ensureWindowFontsLoaded() {
  if (windowFontsLoadPromise != null) return windowFontsLoadPromise;
  windowFontsLoadPromise = loadWindowFonts();
  try {
    await windowFontsLoadPromise;
  } catch (error) {
    throw ((windowFontsLoadPromise = null), error);
  }
}
__name(ensureWindowFontsLoaded, "ensureWindowFontsLoaded");
