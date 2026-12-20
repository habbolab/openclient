function graphicContextRgbaColor(color, alpha = 1) {
  let rgb = Number.isFinite(color) ? (color >>> 0) & 16777215 : 0;
  let red = (rgb >>> 16) & 255;
  let green = (rgb >>> 8) & 255;
  let blue = rgb & 255;
  return `rgba(${red}, ${green}, ${blue}, ${Math.max(0, Math.min(1, alpha))})`;
}
__name(graphicContextRgbaColor, "toCssRgba");
