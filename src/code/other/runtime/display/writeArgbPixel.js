function writeArgbPixel(pixels, offset, argb) {
  pixels[offset] = (argb >>> 16) & 255;
  pixels[offset + 1] = (argb >>> 8) & 255;
  pixels[offset + 2] = argb & 255;
  pixels[offset + 3] = (argb >>> 24) & 255;
}
__name(writeArgbPixel, "writeArgbPixel");
