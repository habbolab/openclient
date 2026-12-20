function SVGParser(svg, context) {
  if (typeof svg == "string") {
    let element = document.createElement("div");
    element.innerHTML = svg.trim();
    svg = element.querySelector("svg");
  }
  let state = { context, defs: {}, path: new GraphicsPath() };
  parseSVGDefinitions(svg, state);
  let children = svg.children;
  let { fillStyle, strokeStyle } = parseSVGStyle(svg, state);
  for (let i = 0; i < children.length; i++) {
    let child = children[i];
    if (child.nodeName.toLowerCase() !== "defs") {
      renderChildren(child, state, fillStyle, strokeStyle);
    }
  }
  return context;
}
function renderChildren(element, state, fillStyle, strokeStyle) {
  let children = element.children;
  let { fillStyle: childFillStyle, strokeStyle: childStrokeStyle } = parseSVGStyle(element, state);
  if (childFillStyle && fillStyle) {
    fillStyle = { ...fillStyle, ...childFillStyle };
  } else {
    if (childFillStyle) {
      fillStyle = childFillStyle;
    }
  }
  if (childStrokeStyle && strokeStyle) {
    strokeStyle = { ...strokeStyle, ...childStrokeStyle };
  } else {
    if (childStrokeStyle) {
      strokeStyle = childStrokeStyle;
    }
  }
  let hasNoStyle = !fillStyle && !strokeStyle;
  if (hasNoStyle) {
    fillStyle = { color: 0 };
  }
  let x;
  let y;
  let startX;
  let startY;
  let endX;
  let endY;
  let centerX;
  let centerY;
  let radius;
  let radiusX;
  let radiusY;
  let points;
  let pointsAttribute;
  let pathData;
  let svgPath;
  let width;
  let height;
  switch (element.nodeName.toLowerCase()) {
    case "path": {
      pathData = element.getAttribute("d");
      let attribute = element.getAttribute("fill-rule");
      let subpaths = extractSubpaths(pathData);
      let isEvenOdd = attribute === "evenodd";
      let hasMultipleSubpaths = subpaths.length > 1;
      if (isEvenOdd && hasMultipleSubpaths) {
        let sortedSubpaths = subpaths.map((subpath) => ({ path: subpath, area: calculatePathArea(subpath) }));
        sortedSubpaths.sort((first, second) => second.area - first.area);
        if (subpaths.length > 3 || !checkForNestedPattern(sortedSubpaths))
          for (let i = 0; i < sortedSubpaths.length; i++) {
            let subpathEntry = sortedSubpaths[i];
            let isFirst = i === 0;
            state.context.beginPath();
            let graphicsPath = new GraphicsPath(void 0, true);
            appendSVGPath(subpathEntry.path, graphicsPath);
            state.context.path(graphicsPath);
            if (isFirst) {
              if (fillStyle) {
                state.context.fill(fillStyle);
              }
              if (strokeStyle) {
                state.context.stroke(strokeStyle);
              }
            } else {
              state.context.cut();
            }
          }
        else
          for (let i = 0; i < sortedSubpaths.length; i++) {
            let subpathEntry = sortedSubpaths[i];
            let isCut = i % 2 === 1;
            state.context.beginPath();
            let graphicsPath = new GraphicsPath(void 0, true);
            appendSVGPath(subpathEntry.path, graphicsPath);
            state.context.path(graphicsPath);
            if (isCut) {
              state.context.cut();
            } else {
              if (fillStyle) {
                state.context.fill(fillStyle);
              }
              if (strokeStyle) {
                state.context.stroke(strokeStyle);
              }
            }
          }
      } else {
        let isEvenOdd = attribute ? attribute === "evenodd" : true;
        svgPath = new GraphicsPath(pathData, isEvenOdd);
        state.context.path(svgPath);
        if (fillStyle) {
          state.context.fill(fillStyle);
        }
        if (strokeStyle) {
          state.context.stroke(strokeStyle);
        }
      }
      break;
    }
    case "circle":
      centerX = parseSVGFloatAttribute(element, "cx", 0);
      centerY = parseSVGFloatAttribute(element, "cy", 0);
      radius = parseSVGFloatAttribute(element, "r", 0);
      state.context.ellipse(centerX, centerY, radius, radius);
      if (fillStyle) {
        state.context.fill(fillStyle);
      }
      if (strokeStyle) {
        state.context.stroke(strokeStyle);
      }
      break;
    case "rect":
      x = parseSVGFloatAttribute(element, "x", 0);
      y = parseSVGFloatAttribute(element, "y", 0);
      width = parseSVGFloatAttribute(element, "width", 0);
      height = parseSVGFloatAttribute(element, "height", 0);
      radiusX = parseSVGFloatAttribute(element, "rx", 0);
      radiusY = parseSVGFloatAttribute(element, "ry", 0);
      if (radiusX || radiusY) {
        state.context.roundRect(x, y, width, height, radiusX || radiusY);
      } else {
        state.context.rect(x, y, width, height);
      }
      if (fillStyle) {
        state.context.fill(fillStyle);
      }
      if (strokeStyle) {
        state.context.stroke(strokeStyle);
      }
      break;
    case "ellipse":
      centerX = parseSVGFloatAttribute(element, "cx", 0);
      centerY = parseSVGFloatAttribute(element, "cy", 0);
      radiusX = parseSVGFloatAttribute(element, "rx", 0);
      radiusY = parseSVGFloatAttribute(element, "ry", 0);
      state.context.beginPath();
      state.context.ellipse(centerX, centerY, radiusX, radiusY);
      if (fillStyle) {
        state.context.fill(fillStyle);
      }
      if (strokeStyle) {
        state.context.stroke(strokeStyle);
      }
      break;
    case "line":
      startX = parseSVGFloatAttribute(element, "x1", 0);
      startY = parseSVGFloatAttribute(element, "y1", 0);
      endX = parseSVGFloatAttribute(element, "x2", 0);
      endY = parseSVGFloatAttribute(element, "y2", 0);
      state.context.beginPath();
      state.context.moveTo(startX, startY);
      state.context.lineTo(endX, endY);
      if (strokeStyle) {
        state.context.stroke(strokeStyle);
      }
      break;
    case "polygon":
      pointsAttribute = element.getAttribute("points");
      points = pointsAttribute.match(/-?\d+/g).map((numberText) => parseInt(numberText, 10));
      state.context.poly(points, true);
      if (fillStyle) {
        state.context.fill(fillStyle);
      }
      if (strokeStyle) {
        state.context.stroke(strokeStyle);
      }
      break;
    case "polyline":
      pointsAttribute = element.getAttribute("points");
      points = pointsAttribute.match(/-?\d+/g).map((numberText) => parseInt(numberText, 10));
      state.context.poly(points, false);
      if (strokeStyle) {
        state.context.stroke(strokeStyle);
      }
      break;
    case "g":
    case "svg":
      break;
    default: {
      warn(`[SVG parser] <${element.nodeName}> elements unsupported`);
      break;
    }
  }
  if (hasNoStyle) {
    fillStyle = null;
  }
  for (let i = 0; i < children.length; i++) renderChildren(children[i], state, fillStyle, strokeStyle);
}
var initSVGParser = __esm(() => {
  "use strict";

  initWarn();
  initGraphicsPath();
  initParseSVGDefinitions();
  initParseSVGFloatAttribute();
  initParseSVGStyle();
  initCheckForNestedPattern();
  initExtractSubpaths();
  __name(SVGParser, "SVGParser");
  __name(renderChildren, "renderChildren");
});
