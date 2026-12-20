function parseHexColor(text) {
  let match = /^#?([0-9a-f]{6})$/i.exec(text.trim());
  return match ? Number.parseInt(match[1], 16) : null;
}
__name(parseHexColor, "parseHexColor_");
