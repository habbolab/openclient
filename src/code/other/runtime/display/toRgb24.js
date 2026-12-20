function toRgb24(value) {
  return Number.isFinite(value) ? (value >>> 0) & 16777215 : 0;
}
__name(toRgb24, "toRgb24");
