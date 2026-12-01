function toRgb24(i) {
  return Number.isFinite(i) ? (i >>> 0) & 16777215 : 0;
}
__name(toRgb24, "toRgb24");
