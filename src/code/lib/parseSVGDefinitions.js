function parseSVGDefinitions(i, e) {
  let t = i.querySelectorAll("defs");
  for (let i = 0; i < t.length; i++) {
    let a = t[i];
    for (let j = 0; j < a.children.length; j++) {
      let o = a.children[j];
      switch (o.nodeName.toLowerCase()) {
        case "lineargradient":
          e.defs[o.id] = parseLinearGradient(o);
          break;
        case "radialgradient":
          e.defs[o.id] = parseRadialGradient(o);
          break;
        default:
          break;
      }
    }
  }
}
function parseGradientCoordinate(i, e, t) {
  let attribute = i.getAttribute(e);
  if (attribute?.trim().endsWith("%")) {
    let a = Number(attribute.trim().slice(0, -1));
    return Number.isNaN(a) ? t : a / 100;
  }
  return parseSVGFloatAttribute(i, e, t);
}
function parseGradientTextureSpace(i) {
  return (i.getAttribute("gradientUnits") || "objectBoundingBox") === "objectBoundingBox" ? "local" : "global";
}
function parseGradientColorStops(i) {
  let e = [];
  for (let t = 0; t < i.children.length; t++) {
    let r = i.children[t];
    let a = parseGradientCoordinate(r, "offset", 0);
    let s = ___a.shared.setValue(r.getAttribute("stop-color")).toNumber();
    e.push({ offset: a, color: s });
  }
  return e;
}
function parseLinearGradient(i) {
  let e = parseGradientCoordinate(i, "x1", 0);
  let t = parseGradientCoordinate(i, "y1", 0);
  let r = parseGradientCoordinate(i, "x2", 1);
  let a = parseGradientCoordinate(i, "y2", 0);
  return new PixiFillGradient({
    type: "linear",
    start: { x: e, y: t },
    end: { x: r, y: a },
    textureSpace: parseGradientTextureSpace(i),
    colorStops: parseGradientColorStops(i),
  });
}
function parseRadialGradient(i) {
  let e = parseGradientCoordinate(i, "cx", 0.5);
  let t = parseGradientCoordinate(i, "cy", 0.5);
  let r = parseGradientCoordinate(i, "r", 0.5);
  let a = parseGradientCoordinate(i, "fx", e);
  let s = parseGradientCoordinate(i, "fy", t);
  let o = parseGradientCoordinate(i, "fr", 0);
  return new PixiFillGradient({
    type: "radial",
    center: { x: a, y: s },
    innerRadius: o,
    outerCenter: { x: e, y: t },
    outerRadius: r,
    textureSpace: parseGradientTextureSpace(i),
    colorStops: parseGradientColorStops(i),
  });
}
var initParseSVGDefinitions = __esm(() => {
  "use strict";

  initColor();
  initFillGradient();
  initParseSVGFloatAttribute();
  __name(parseSVGDefinitions, "parseSVGDefinitions");
  __name(parseGradientCoordinate, "parseGradientCoordinate");
  __name(parseGradientTextureSpace, "parseGradientTextureSpace");
  __name(parseGradientColorStops, "parseGradientColorStops");
  __name(parseLinearGradient, "parseLinearGradient");
  __name(parseRadialGradient, "parseRadialGradient");
});
