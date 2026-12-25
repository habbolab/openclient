function fillTriangles(context, vertices, indices) {
  context.beginPath();
  for (let i = 0; i < indices.length; i += 3) {
    let indexA = indices[i] * 2;
    let indexB = indices[i + 1] * 2;
    let indexC = indices[i + 2] * 2;
    context.moveTo(vertices[indexA], vertices[indexA + 1]);
    context.lineTo(vertices[indexB], vertices[indexB + 1]);
    context.lineTo(vertices[indexC], vertices[indexC + 1]);
    context.closePath();
  }
  context.fill();
}
function colorToHex(color) {
  return `#${(color & 16777215).toString(16).padStart(6, "0")}`;
}
function buildRoundedRectPath(context, x, y, width, height, radius) {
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
function buildShapePath(context, shape) {
  switch (shape.type) {
    case "rectangle": {
      let rectangle = shape;
      context.rect(rectangle.x, rectangle.y, rectangle.width, rectangle.height);
      break;
    }
    case "roundedRectangle": {
      let roundedRect = shape;
      buildRoundedRectPath(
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
      context.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
      break;
    }
    case "ellipse": {
      let ellipse = shape;
      if (context.ellipse) {
        context.ellipse(ellipse.x, ellipse.y, ellipse.halfWidth, ellipse.halfHeight, 0, 0, Math.PI * 2);
      } else {
        context.save();
        context.translate(ellipse.x, ellipse.y);
        context.scale(ellipse.halfWidth, ellipse.halfHeight);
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
function addHolePaths(context, holes) {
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
    buildShapePath(context, hole.shape);
    if (hasTransform) {
      context.restore();
    }
  }
  return true;
}
function getCanvasStyle(style, color, textureMatrix, parentTransform) {
  let fill = style.fill;
  if (fill instanceof PixiFillGradient) {
    fill.buildGradient();
    let texture = fill.texture;
    if (texture) {
      let tintedPattern = canvasUtils.getTintedPattern(texture, color);
      let gradientMatrix = textureMatrix
        ? patternMatrix.copyFrom(textureMatrix).scale(texture.source.pixelWidth, texture.source.pixelHeight)
        : patternMatrix.copyFrom(fill.transform);
      if (parentTransform && !style.textureSpace) {
        gradientMatrix.append(parentTransform);
      }
      canvasUtils.applyPatternTransform(tintedPattern, gradientMatrix);
      return tintedPattern;
    }
  }
  if (fill instanceof FillPattern) {
    let tintedPattern = canvasUtils.getTintedPattern(fill.texture, color);
    canvasUtils.applyPatternTransform(tintedPattern, fill.transform, false);
    return tintedPattern;
  }
  let texture = style.texture;
  if (texture && texture !== Texture.WHITE) {
    if (!texture.source.resource) return missingTextureFillColor;
    let tintedPattern = canvasUtils.getTintedPattern(texture, color);
    let matrix = style.matrix;
    if (textureMatrix) {
      let { resolution: source } = texture.source;
      matrix = patternMatrix.copyFrom(textureMatrix);
      if (texture.rotate) {
        let { uvs, orig } = texture;
        matrix
          .prepend(
            uvTextureMatrix
              .set(uvs.x1 - uvs.x0, uvs.y1 - uvs.y0, uvs.x3 - uvs.x0, uvs.y3 - uvs.y0, uvs.x0, uvs.y0)
              .invert(),
          )
          .scale(orig.width * source, orig.height * source);
      } else
        matrix
          .scale(texture.source.pixelWidth, texture.source.pixelHeight)
          .translate(-texture.frame.x * source, -texture.frame.y * source);
    }
    canvasUtils.applyPatternTransform(tintedPattern, matrix);
    return tintedPattern;
  }
  return colorToHex(color);
}
var missingTextureFillColor;
var contextTransformMatrix;
var fillTextureMatrix;
var primitiveTransformMatrix;
var patternMatrix;
var uvTextureMatrix;
var CanvasGraphicsAdaptor;
var initCanvasGraphicsAdaptor = __esm(() => {
  "use strict";

  initExtensions();
  initGroupD8();
  initMatrix();
  initCanvasUtils();
  initTexture();
  initGetGlobalMixin();
  initMultiplyHexColors();
  initBuildLine();
  initFillGradient();
  initFillPattern();
  initBuildContextBatches();
  initGenerateTextureMatrix();
  missingTextureFillColor = "#808080";
  contextTransformMatrix = new Matrix();
  fillTextureMatrix = new Matrix();
  primitiveTransformMatrix = new Matrix();
  patternMatrix = new Matrix();
  uvTextureMatrix = new Matrix();
  __name(fillTriangles, "fillTriangles");
  __name(colorToHex, "colorToHex");
  __name(buildRoundedRectPath, "buildRoundedRectPath");
  __name(buildShapePath, "buildShapePath");
  __name(addHolePaths, "addHolePaths");
  __name(getCanvasStyle, "getCanvasStyle");
  CanvasGraphicsAdaptor = class {
    static {
      __name(this, "CanvasGraphicsAdaptor");
    }
    constructor() {
      this.shader = null;
    }
    contextChange(renderer) {}
    execute(pipe, graphics) {
      let renderer = pipe.renderer;
      let canvasContext = renderer.canvasContext;
      let activeContext = canvasContext.activeContext;
      let groupTransform = graphics.groupTransform;
      let worldColor = renderer.globalUniforms.globalUniformData?.worldColor ?? 4294967295;
      let groupColorAlpha = graphics.groupColorAlpha;
      let worldAlpha = ((worldColor >>> 24) & 255) / 255;
      let groupAlpha = ((groupColorAlpha >>> 24) & 255) / 255;
      let alphaMultiplier = renderer.filter?.alphaMultiplier ?? 1;
      let alpha = worldAlpha * groupAlpha * alphaMultiplier;
      if (alpha <= 0) return;
      let worldRgb = worldColor & 16777215;
      let groupRgb = groupColorAlpha & 16777215;
      let tint = bgr2rgb(multiplyHexColors(groupRgb, worldRgb));
      let roundPixels = renderer._roundPixels | graphics._roundPixels;
      activeContext.save();
      canvasContext.setContextTransform(groupTransform, roundPixels === 1);
      canvasContext.setBlendMode(graphics.groupBlendMode);
      let instructions = graphics.context.instructions;
      for (let i = 0; i < instructions.length; i++) {
        let instruction = instructions[i];
        if (instruction.action === "texture") {
          let data = instruction.data;
          let image = data.image;
          let canvasSource = image ? canvasUtils.getCanvasSource(image) : null;
          if (!canvasSource) continue;
          let textureAlpha = data.alpha * alpha;
          if (textureAlpha <= 0) continue;
          let textureTint = multiplyHexColors(data.style, tint);
          activeContext.globalAlpha = textureAlpha;
          let drawSource = canvasSource;
          if (textureTint !== 16777215) {
            drawSource = canvasUtils.getTintedCanvas({ texture: image }, textureTint);
          }
          let frame = image.frame;
          let resolution = image.source._resolution ?? image.source.resolution ?? 1;
          let sourceX = frame.x * resolution;
          let sourceY = frame.y * resolution;
          let sourceWidth = frame.width * resolution;
          let sourceHeight = frame.height * resolution;
          if (drawSource !== canvasSource) {
            sourceX = 0;
            sourceY = 0;
          }
          let transform = data.transform;
          let hasTransform = transform && !transform.isIdentity();
          let rotate = image.rotate;
          if (hasTransform || rotate) {
            contextTransformMatrix.copyFrom(groupTransform);
            if (hasTransform) {
              contextTransformMatrix.append(transform);
            }
            if (rotate) {
              groupD8.matrixAppendRotationInv(contextTransformMatrix, rotate, data.dx, data.dy, data.dw, data.dh);
            }
            canvasContext.setContextTransform(contextTransformMatrix, roundPixels === 1);
          } else {
            canvasContext.setContextTransform(groupTransform, roundPixels === 1);
          }
          activeContext.drawImage(
            drawSource,
            sourceX,
            sourceY,
            drawSource === canvasSource ? sourceWidth : drawSource.width,
            drawSource === canvasSource ? sourceHeight : drawSource.height,
            rotate ? 0 : data.dx,
            rotate ? 0 : data.dy,
            data.dw,
            data.dh,
          );
          if (hasTransform || rotate) {
            canvasContext.setContextTransform(groupTransform, roundPixels === 1);
          }
          continue;
        }
        let data = instruction.data;
        let shapePath = data?.path?.shapePath;
        if (!shapePath?.shapePrimitives?.length) continue;
        let style = data.style;
        let tintedColor = multiplyHexColors(style.color, tint);
        let styleAlpha = style.alpha * alpha;
        if (styleAlpha <= 0) continue;
        let isStroke = instruction.action === "stroke";
        activeContext.globalAlpha = styleAlpha;
        if (isStroke) {
          let strokeStyle = style;
          activeContext.lineWidth = strokeStyle.width;
          activeContext.lineCap = strokeStyle.cap;
          activeContext.lineJoin = strokeStyle.join;
          activeContext.miterLimit = strokeStyle.miterLimit;
        }
        let shapePrimitives = shapePath.shapePrimitives;
        if (!isStroke && data.hole?.shapePath?.shapePrimitives?.length) {
          let lastPrimitive = shapePrimitives[shapePrimitives.length - 1];
          lastPrimitive.holes = data.hole.shapePath.shapePrimitives;
        }
        for (let j = 0; j < shapePrimitives.length; j++) {
          let primitive = shapePrimitives[j];
          if (!primitive?.shape) continue;
          let transform = primitive.transform;
          let hasTransform = transform && !transform.isIdentity();
          let hasTexture = style.texture && style.texture !== Texture.WHITE;
          let textureTransform = style.textureSpace === "global" ? transform : null;
          let primitiveTextureMatrix = hasTexture
            ? generateTextureMatrix(fillTextureMatrix, style, primitive.shape, textureTransform)
            : null;
          let primitiveTransform = hasTransform
            ? primitiveTransformMatrix.copyFrom(groupTransform).append(transform)
            : groupTransform;
          let canvasStyle = getCanvasStyle(style, tintedColor, primitiveTextureMatrix, primitiveTransform);
          if (hasTransform) {
            activeContext.save();
            activeContext.transform(transform.a, transform.b, transform.c, transform.d, transform.tx, transform.ty);
          }
          if (isStroke) {
            let strokeStyle = style;
            if (strokeStyle.alignment !== 0.5 && !strokeStyle.pixelLine) {
              let points = [];
              let vertices = [];
              let indices = [];
              if (shapeBuilders[primitive.shape.type]?.build(primitive.shape, points)) {
                let closePath = primitive.shape.closePath ?? true;
                buildLine(points, strokeStyle, false, closePath, vertices, indices);
                activeContext.fillStyle = canvasStyle;
                fillTriangles(activeContext, vertices, indices);
              } else {
                activeContext.strokeStyle = canvasStyle;
                activeContext.beginPath();
                buildShapePath(activeContext, primitive.shape);
                activeContext.stroke();
              }
            } else {
              activeContext.strokeStyle = canvasStyle;
              activeContext.beginPath();
              buildShapePath(activeContext, primitive.shape);
              activeContext.stroke();
            }
          } else {
            activeContext.fillStyle = canvasStyle;
            activeContext.beginPath();
            buildShapePath(activeContext, primitive.shape);
            if (addHolePaths(activeContext, primitive.holes)) {
              activeContext.fill("evenodd");
            } else {
              activeContext.fill();
            }
          }
          if (hasTransform) {
            activeContext.restore();
          }
        }
      }
      activeContext.restore();
    }
    destroy() {
      this.shader = null;
    }
  };
  CanvasGraphicsAdaptor.extension = { type: [ExtensionType.CanvasPipesAdaptor], name: "graphics" };
});
