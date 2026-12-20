function formatHexColor(color) {
  return `#${color.toString(16).toUpperCase().padStart(6, "0")}`;
}
__name(formatHexColor, "formatHexColor");
