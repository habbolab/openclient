function graphicContextRgbaColor(i, e = 1) {
  let t = Number.isFinite(i) ? (i >>> 0) & 16777215 : 0;
  let r = (t >>> 16) & 255;
  let a = (t >>> 8) & 255;
  let s = t & 255;
  return `rgba(${r}, ${a}, ${s}, ${Math.max(0, Math.min(1, e))})`;
}
__name(graphicContextRgbaColor, "toCssRgba");
