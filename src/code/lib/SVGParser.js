function SVGParser(i, context) {
  if (typeof i == "string") {
    let element = document.createElement("div");
    element.innerHTML = i.trim();
    i = element.querySelector("svg");
  }
  let state = { context, defs: {}, path: new GraphicsPath() };
  parseSVGDefinitions(i, state);
  let children = i.children;
  let { fillStyle, strokeStyle } = parseSVGStyle(i, state);
  for (let i = 0; i < children.length; i++) {
    let child = children[i];
    if (child.nodeName.toLowerCase() !== "defs") {
      renderChildren(child, state, fillStyle, strokeStyle);
    }
  }
  return context;
}
function renderChildren(i, state, fillStyle, strokeStyle) {
  let children = i.children;
  let { fillStyle: childFillStyle, strokeStyle: childStrokeStyle } = parseSVGStyle(i, state);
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
  let x1;
  let y1;
  let x2;
  let y2;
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
  switch (i.nodeName.toLowerCase()) {
    case "path": {
      pathData = i.getAttribute("d");
      let attribute = i.getAttribute("fill-rule");
      let subpaths = extractSubpaths(pathData);
      let isEvenOdd = attribute === "evenodd";
      let hasMultipleSubpaths = subpaths.length > 1;
      if (isEvenOdd && hasMultipleSubpaths) {
        let ce = subpaths.map((subpath) => ({ path: subpath, area: calculatePathArea(subpath) }));
        ce.sort((first, second) => second.area - first.area);
        if (subpaths.length > 3 || !checkForNestedPattern(ce))
          for (let i = 0; i < ce.length; i++) {
            let Ye = ce[i];
            let Ct = i === 0;
            state.context.beginPath();
            let graphicsPath = new GraphicsPath(void 0, true);
            appendSVGPath(Ye.path, graphicsPath);
            state.context.path(graphicsPath);
            if (Ct) {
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
          for (let i = 0; i < ce.length; i++) {
            let Ye = ce[i];
            let Ct = i % 2 === 1;
            state.context.beginPath();
            let graphicsPath = new GraphicsPath(void 0, true);
            appendSVGPath(Ye.path, graphicsPath);
            state.context.path(graphicsPath);
            if (Ct) {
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
        let ce = attribute ? attribute === "evenodd" : true;
        svgPath = new GraphicsPath(pathData, ce);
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
      centerX = parseSVGFloatAttribute(i, "cx", 0);
      centerY = parseSVGFloatAttribute(i, "cy", 0);
      radius = parseSVGFloatAttribute(i, "r", 0);
      state.context.ellipse(centerX, centerY, radius, radius);
      if (fillStyle) {
        state.context.fill(fillStyle);
      }
      if (strokeStyle) {
        state.context.stroke(strokeStyle);
      }
      break;
    case "rect":
      x = parseSVGFloatAttribute(i, "x", 0);
      y = parseSVGFloatAttribute(i, "y", 0);
      width = parseSVGFloatAttribute(i, "width", 0);
      height = parseSVGFloatAttribute(i, "height", 0);
      radiusX = parseSVGFloatAttribute(i, "rx", 0);
      radiusY = parseSVGFloatAttribute(i, "ry", 0);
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
      centerX = parseSVGFloatAttribute(i, "cx", 0);
      centerY = parseSVGFloatAttribute(i, "cy", 0);
      radiusX = parseSVGFloatAttribute(i, "rx", 0);
      radiusY = parseSVGFloatAttribute(i, "ry", 0);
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
      x1 = parseSVGFloatAttribute(i, "x1", 0);
      y1 = parseSVGFloatAttribute(i, "y1", 0);
      x2 = parseSVGFloatAttribute(i, "x2", 0);
      y2 = parseSVGFloatAttribute(i, "y2", 0);
      state.context.beginPath();
      state.context.moveTo(x1, y1);
      state.context.lineTo(x2, y2);
      if (strokeStyle) {
        state.context.stroke(strokeStyle);
      }
      break;
    case "polygon":
      pointsAttribute = i.getAttribute("points");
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
      pointsAttribute = i.getAttribute("points");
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
      warn(`[SVG parser] <${i.nodeName}> elements unsupported`);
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
