async function registerLoaderFonts() {
  await ensureWindowFontsLoaded();
  LoaderUI.ubuntu_regular = getLoadedFontFace("Ubuntu", "400", "normal");
  LoaderUI.ubuntu_bold = getLoadedFontFace("Ubuntu", "700", "normal");
  LoaderUI.ubuntu_italic = getLoadedFontFace("Ubuntu", "400", "italic");
  LoaderUI.ubuntu_bold_italic = getLoadedFontFace("Ubuntu", "700", "italic");
}
__name(registerLoaderFonts, "registerLoaderFonts");
