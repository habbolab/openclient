function writeArgbPixel(i, e, t) {
  i[e] = (t >>> 16) & 255;
  i[e + 1] = (t >>> 8) & 255;
  i[e + 2] = t & 255;
  i[e + 3] = (t >>> 24) & 255;
}
__name(writeArgbPixel, "writeArgbPixel");
