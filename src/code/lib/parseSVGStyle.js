function parseSVGStyle(element, context) {
  let attribute = element.getAttribute("style");
  let strokeStyle = {};
  let fillStyle = {};
  let styleState = { strokeStyle, fillStyle, useFill: false, useStroke: false };
  for (let attributeName in styleAttributes) {
    let attribute = element.getAttribute(attributeName);
    if (attribute) {
      parseAttribute(context, styleState, attributeName, attribute.trim());
    }
  }
  if (attribute) {
    let declarations = attribute.split(";");
    for (let i = 0; i < declarations.length; i++) {
      let declaration = declarations[i].trim();
      let [property, value] = declaration.split(":");
      if (styleAttributes[property]) {
        parseAttribute(context, styleState, property, value.trim());
      }
    }
  }
  return {
    strokeStyle: styleState.useStroke ? strokeStyle : null,
    fillStyle: styleState.useFill ? fillStyle : null,
    useFill: styleState.useFill,
    useStroke: styleState.useStroke,
  };
}
function parseAttribute(context, styleState, attributeName, value) {
  switch (attributeName) {
    case "stroke":
      if (value !== "none") {
        if (value.startsWith("url(")) {
          let gradientId = extractSvgUrlId(value);
          styleState.strokeStyle.fill = context.defs[gradientId];
        } else styleState.strokeStyle.color = ColorClass.shared.setValue(value).toNumber();
        styleState.useStroke = true;
      }
      break;
    case "stroke-width":
      styleState.strokeStyle.width = Number(value);
      break;
    case "fill":
      if (value !== "none") {
        if (value.startsWith("url(")) {
          let gradientId = extractSvgUrlId(value);
          styleState.fillStyle.fill = context.defs[gradientId];
        } else styleState.fillStyle.color = ColorClass.shared.setValue(value).toNumber();
        styleState.useFill = true;
      }
      break;
    case "fill-opacity":
      styleState.fillStyle.alpha = Number(value);
      break;
    case "stroke-opacity":
      styleState.strokeStyle.alpha = Number(value);
      break;
    case "opacity":
      styleState.fillStyle.alpha = Number(value);
      styleState.strokeStyle.alpha = Number(value);
      break;
  }
}
var styleAttributes;
var initParseSVGStyle = __esm(() => {
  "use strict";

  initColor();
  initExtractSvgUrlId();
  styleAttributes = {
    fill: { type: "paint", default: 0 },
    "fill-opacity": { type: "number", default: 1 },
    stroke: { type: "paint", default: 0 },
    "stroke-width": { type: "number", default: 1 },
    "stroke-opacity": { type: "number", default: 1 },
    "stroke-linecap": { type: "string", default: "butt" },
    "stroke-linejoin": { type: "string", default: "miter" },
    "stroke-miterlimit": { type: "number", default: 10 },
    "stroke-dasharray": { type: "string", default: "none" },
    "stroke-dashoffset": { type: "number", default: 0 },
    opacity: { type: "number", default: 1 },
  };
  __name(parseSVGStyle, "parseSVGStyle");
  __name(parseAttribute, "parseAttribute");
});
