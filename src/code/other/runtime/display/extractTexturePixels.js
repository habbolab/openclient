function extractTexturePixels(texture) {
  return texture instanceof Texture ? (applicationRenderer?.extract.pixels(texture) ?? null) : null;
}
__name(extractTexturePixels, "extractTexturePixels");
