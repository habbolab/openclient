function parseSVGDefinitions(svgElement, context) {
  let defsElements = svgElement.querySelectorAll("defs");
  for (let i = 0; i < defsElements.length; i++) {
    let defsElement = defsElements[i];
    for (let j = 0; j < defsElement.children.length; j++) {
      let definition = defsElement.children[j];
      switch (definition.nodeName.toLowerCase()) {
        case "lineargradient":
          context.defs[definition.id] = parseLinearGradient(definition);
          break;
        case "radialgradient":
          context.defs[definition.id] = parseRadialGradient(definition);
          break;
        default:
          break;
      }
    }
  }
}
function parseGradientCoordinate(element, attributeName, fallback) {
  let attribute = element.getAttribute(attributeName);
  if (attribute?.trim().endsWith("%")) {
    let percentValue = Number(attribute.trim().slice(0, -1));
    return Number.isNaN(percentValue) ? fallback : percentValue / 100;
  }
  return parseSVGFloatAttribute(element, attributeName, fallback);
}
function parseGradientTextureSpace(element) {
  return (element.getAttribute("gradientUnits") || "objectBoundingBox") === "objectBoundingBox" ? "local" : "global";
}
function parseGradientColorStops(element) {
  let colorStops = [];
  for (let index = 0; index < element.children.length; index++) {
    let stopElement = element.children[index];
    let offset = parseGradientCoordinate(stopElement, "offset", 0);
    let color = ColorClass.shared.setValue(stopElement.getAttribute("stop-color")).toNumber();
    colorStops.push({ offset, color });
  }
  return colorStops;
}
function parseLinearGradient(element) {
  let startX = parseGradientCoordinate(element, "x1", 0);
  let startY = parseGradientCoordinate(element, "y1", 0);
  let endX = parseGradientCoordinate(element, "x2", 1);
  let endY = parseGradientCoordinate(element, "y2", 0);
  return new PixiFillGradient({
    type: "linear",
    start: { x: startX, y: startY },
    end: { x: endX, y: endY },
    textureSpace: parseGradientTextureSpace(element),
    colorStops: parseGradientColorStops(element),
  });
}
function parseRadialGradient(element) {
  let centerX = parseGradientCoordinate(element, "cx", 0.5);
  let centerY = parseGradientCoordinate(element, "cy", 0.5);
  let radius = parseGradientCoordinate(element, "r", 0.5);
  let focalX = parseGradientCoordinate(element, "fx", centerX);
  let focalY = parseGradientCoordinate(element, "fy", centerY);
  let focalRadius = parseGradientCoordinate(element, "fr", 0);
  return new PixiFillGradient({
    type: "radial",
    center: { x: focalX, y: focalY },
    innerRadius: focalRadius,
    outerCenter: { x: centerX, y: centerY },
    outerRadius: radius,
    textureSpace: parseGradientTextureSpace(element),
    colorStops: parseGradientColorStops(element),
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
