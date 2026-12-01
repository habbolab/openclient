function isZeroPalette(i) {
  for (let e = 0; e < i.length; e++) if (Number(i[e] ?? 0) >>> 0) return false;
  return true;
}
__name(isZeroPalette, "isZeroPalette");
