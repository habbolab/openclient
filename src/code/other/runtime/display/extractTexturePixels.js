function extractTexturePixels(i) {
  return i instanceof Texture ? (applicationRenderer?.extract.pixels(i) ?? null) : null;
}
__name(extractTexturePixels, "extractTexturePixels");
