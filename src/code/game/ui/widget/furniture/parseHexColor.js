function parseHexColor(i) {
  let e = /^#?([0-9a-f]{6})$/i.exec(i.trim());
  return e ? Number.parseInt(e[1], 16) : null;
}
__name(parseHexColor, "parseHexColor_");
