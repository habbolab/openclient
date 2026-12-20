function isZeroPalette(palette) {
  for (let index = 0; index < palette.length; index++) if (Number(palette[index] ?? 0) >>> 0) return false;
  return true;
}
__name(isZeroPalette, "isZeroPalette");
