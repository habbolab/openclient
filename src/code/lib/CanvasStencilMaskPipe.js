function stencilBuildRoundedRectPath(context, x, y, width, height, radius) {
  radius = Math.max(0, Math.min(radius, Math.min(width, height) / 2));
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
}
function stencilBuildShapePath(context, shape) {
  switch (shape.type) {
    case "rectangle": {
      let rectangle = shape;
      context.rect(rectangle.x, rectangle.y, rectangle.width, rectangle.height);
      break;
    }
    case "roundedRectangle": {
      let roundedRect = shape;
      stencilBuildRoundedRectPath(
        context,
        roundedRect.x,
        roundedRect.y,
        roundedRect.width,
        roundedRect.height,
        roundedRect.radius,
      );
      break;
    }
    case "circle": {
      let circle = shape;
      context.moveTo(circle.x + circle.radius, circle.y);
      context.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
      break;
    }
    case "ellipse": {
      let ellipse = shape;
      if (context.ellipse) {
        context.moveTo(ellipse.x + ellipse.halfWidth, ellipse.y);
        context.ellipse(ellipse.x, ellipse.y, ellipse.halfWidth, ellipse.halfHeight, 0, 0, Math.PI * 2);
      } else {
        context.save();
        context.translate(ellipse.x, ellipse.y);
        context.scale(ellipse.halfWidth, ellipse.halfHeight);
        context.moveTo(1, 0);
        context.arc(0, 0, 1, 0, Math.PI * 2);
        context.restore();
      }
      break;
    }
    case "triangle": {
      let triangle = shape;
      context.moveTo(triangle.x, triangle.y);
      context.lineTo(triangle.x2, triangle.y2);
      context.lineTo(triangle.x3, triangle.y3);
      context.closePath();
      break;
    }
    case "polygon":
    default: {
      let polygon = shape;
      let points = polygon.points;
      if (!points?.length) break;
      context.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2) context.lineTo(points[i], points[i + 1]);
      if (polygon.closePath) {
        context.closePath();
      }
      break;
    }
  }
}
function buildStrokeMaskPath(context, shape, style) {
  let points = [];
  let vertices = [];
  let indices = [];
  if (!shapeBuilders[shape.type]?.build(shape, points)) return false;
  let closePath = shape.closePath ?? true;
  buildLine(points, style, false, closePath, vertices, indices);
  for (let i = 0; i < indices.length; i += 3) {
    let indexA = indices[i] * 2;
    let indexB = indices[i + 1] * 2;
    let indexC = indices[i + 2] * 2;
    context.moveTo(vertices[indexA], vertices[indexA + 1]);
    context.lineTo(vertices[indexB], vertices[indexB + 1]);
    context.lineTo(vertices[indexC], vertices[indexC + 1]);
    context.closePath();
  }
  return true;
}
function stencilAddHolePaths(context, holes) {
  if (!holes?.length) return false;
  for (let i = 0; i < holes.length; i++) {
    let hole = holes[i];
    if (!hole?.shape) continue;
    let transform = hole.transform;
    let hasTransform = transform && !transform.isIdentity();
    if (hasTransform) {
      context.save();
      context.transform(transform.a, transform.b, transform.c, transform.d, transform.tx, transform.ty);
    }
    stencilBuildShapePath(context, hole.shape);
    if (hasTransform) {
      context.restore();
    }
  }
  return true;
}
var CanvasStencilMaskPipe;
var initCanvasStencilMaskPipe = __esm(() => {
  "use strict";

  initExtensions();
  initBuildLine();
  initGraphics();
  initBuildContextBatches();
  initWarn();
  __name(stencilBuildRoundedRectPath, "buildRoundedRectPath");
  __name(stencilBuildShapePath, "buildShapePath");
  __name(buildStrokeMaskPath, "buildStrokeMaskPath");
  __name(stencilAddHolePaths, "addHolePaths");
  CanvasStencilMaskPipe = class {
    static {
      __name(this, "CanvasStencilMaskPipe");
    }
    constructor(renderer) {
      this._warnedMaskTypes = new Set();
      this._canvasMaskStack = [];
      this._renderer = renderer;
    }
    push(mask, maskedContainer, instructionSet) {
      this._renderer.renderPipes.batch.break(instructionSet);
      instructionSet.add({
        renderPipeId: "stencilMask",
        action: "pushMaskBegin",
        mask,
        inverse: maskedContainer._maskOptions.inverse,
        canBundle: false,
      });
    }
    pop(mask, maskedContainer, instructionSet) {
      this._renderer.renderPipes.batch.break(instructionSet);
      instructionSet.add({
        renderPipeId: "stencilMask",
        action: "popMaskEnd",
        mask,
        inverse: maskedContainer._maskOptions.inverse,
        canBundle: false,
      });
    }
    execute(instruction) {
      if (instruction.action !== "pushMaskBegin" && instruction.action !== "popMaskEnd") return;
      let renderer = this._renderer;
      let canvasContext = renderer.canvasContext;
      let activeContext = canvasContext?.activeContext;
      if (!activeContext) return;
      if (instruction.action === "popMaskEnd") {
        if (this._canvasMaskStack.pop()) {
          activeContext.restore();
        }
        return;
      }
      if (instruction.inverse) {
        this._warnOnce(
          "inverse",
          "CanvasRenderer: inverse masks are not supported on Canvas2D; ignoring inverse flag.",
        );
      }
      let mask = instruction.mask.mask;
      if (!(mask instanceof Graphics)) {
        this._warnOnce("nonGraphics", "CanvasRenderer: only Graphics masks are supported in Canvas2D; skipping mask.");
        this._canvasMaskStack.push(false);
        return;
      }
      let graphics = mask;
      let instructions = graphics.context?.instructions;
      if (!instructions?.length) {
        this._canvasMaskStack.push(false);
        return;
      }
      activeContext.save();
      canvasContext.setContextTransform(graphics.groupTransform, (renderer._roundPixels | graphics._roundPixels) === 1);
      activeContext.beginPath();
      let hasPath = false;
      let hasHoles = false;
      for (let i = 0; i < instructions.length; i++) {
        let graphicsInstruction = instructions[i];
        let action = graphicsInstruction.action;
        if (action !== "fill" && action !== "stroke") continue;
        let data = graphicsInstruction.data;
        let shapePath = data?.path?.shapePath;
        if (!shapePath?.shapePrimitives?.length) continue;
        let isStroke = action === "stroke";
        let shapePrimitives = shapePath.shapePrimitives;
        for (let j = 0; j < shapePrimitives.length; j++) {
          let primitive = shapePrimitives[j];
          if (!primitive?.shape) continue;
          let transform = primitive.transform;
          let hasTransform = transform && !transform.isIdentity();
          if (hasTransform) {
            activeContext.save();
            activeContext.transform(transform.a, transform.b, transform.c, transform.d, transform.tx, transform.ty);
          }
          if (isStroke && data.style) {
            hasPath = buildStrokeMaskPath(activeContext, primitive.shape, data.style) || hasPath;
          } else {
            stencilBuildShapePath(activeContext, primitive.shape);
            hasHoles = stencilAddHolePaths(activeContext, primitive.holes) || hasHoles;
            hasPath = true;
          }
          if (hasTransform) {
            activeContext.restore();
          }
        }
      }
      if (!hasPath) {
        activeContext.restore();
        this._canvasMaskStack.push(false);
        return;
      }
      if (hasHoles) {
        activeContext.clip("evenodd");
      } else {
        activeContext.clip();
      }
      this._canvasMaskStack.push(true);
    }
    destroy() {
      this._renderer = null;
      this._warnedMaskTypes = null;
      this._canvasMaskStack = null;
    }
    _warnOnce(key, message) {
      if (!this._warnedMaskTypes.has(key)) {
        this._warnedMaskTypes.add(key);
        warn(message);
      }
    }
  };
  CanvasStencilMaskPipe.extension = { type: [ExtensionType.CanvasPipes], name: "stencilMask" };
});
