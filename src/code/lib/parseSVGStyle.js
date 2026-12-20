function parseSVGStyle(i, e) {
  let attribute = i.getAttribute("style");
  let r = {};
  let a = {};
  let s = { strokeStyle: r, fillStyle: a, useFill: false, useStroke: false };
  for (let o in styleAttributes) {
    let attribute = i.getAttribute(o);
    if (attribute) {
      parseAttribute(e, s, o, attribute.trim());
    }
  }
  if (attribute) {
    let o = attribute.split(";");
    for (let i = 0; i < o.length; i++) {
      let c = o[i].trim();
      let [f, l] = c.split(":");
      if (styleAttributes[f]) {
        parseAttribute(e, s, f, l.trim());
      }
    }
  }
  return {
    strokeStyle: s.useStroke ? r : null,
    fillStyle: s.useFill ? a : null,
    useFill: s.useFill,
    useStroke: s.useStroke,
  };
}
function parseAttribute(i, e, t, r) {
  switch (t) {
    case "stroke":
      if (r !== "none") {
        if (r.startsWith("url(")) {
          let a = extractSvgUrlId(r);
          e.strokeStyle.fill = i.defs[a];
        } else e.strokeStyle.color = ___a.shared.setValue(r).toNumber();
        e.useStroke = true;
      }
      break;
    case "stroke-width":
      e.strokeStyle.width = Number(r);
      break;
    case "fill":
      if (r !== "none") {
        if (r.startsWith("url(")) {
          let a = extractSvgUrlId(r);
          e.fillStyle.fill = i.defs[a];
        } else e.fillStyle.color = ___a.shared.setValue(r).toNumber();
        e.useFill = true;
      }
      break;
    case "fill-opacity":
      e.fillStyle.alpha = Number(r);
      break;
    case "stroke-opacity":
      e.strokeStyle.alpha = Number(r);
      break;
    case "opacity":
      e.fillStyle.alpha = Number(r);
      e.strokeStyle.alpha = Number(r);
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
