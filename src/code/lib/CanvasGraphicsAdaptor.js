function fillTriangles(i, e, t) {
  i.beginPath();
  for (let r = 0; r < t.length; r += 3) {
    let a = t[r] * 2;
    let s = t[r + 1] * 2;
    let o = t[r + 2] * 2;
    i.moveTo(e[a], e[a + 1]);
    i.lineTo(e[s], e[s + 1]);
    i.lineTo(e[o], e[o + 1]);
    i.closePath();
  }
  i.fill();
}
function colorToHex(i) {
  return `#${(i & 16777215).toString(16).padStart(6, "0")}`;
}
function buildRoundedRectPath(i, e, t, r, a, s) {
  s = Math.max(0, Math.min(s, Math.min(r, a) / 2));
  i.moveTo(e + s, t);
  i.lineTo(e + r - s, t);
  i.quadraticCurveTo(e + r, t, e + r, t + s);
  i.lineTo(e + r, t + a - s);
  i.quadraticCurveTo(e + r, t + a, e + r - s, t + a);
  i.lineTo(e + s, t + a);
  i.quadraticCurveTo(e, t + a, e, t + a - s);
  i.lineTo(e, t + s);
  i.quadraticCurveTo(e, t, e + s, t);
}
function buildShapePath(i, e) {
  switch (e.type) {
    case "rectangle": {
      let t = e;
      i.rect(t.x, t.y, t.width, t.height);
      break;
    }
    case "roundedRectangle": {
      let t = e;
      buildRoundedRectPath(i, t.x, t.y, t.width, t.height, t.radius);
      break;
    }
    case "circle": {
      let t = e;
      i.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
      break;
    }
    case "ellipse": {
      let t = e;
      if (i.ellipse) {
        i.ellipse(t.x, t.y, t.halfWidth, t.halfHeight, 0, 0, Math.PI * 2);
      } else {
        i.save();
        i.translate(t.x, t.y);
        i.scale(t.halfWidth, t.halfHeight);
        i.arc(0, 0, 1, 0, Math.PI * 2);
        i.restore();
      }
      break;
    }
    case "triangle": {
      let t = e;
      i.moveTo(t.x, t.y);
      i.lineTo(t.x2, t.y2);
      i.lineTo(t.x3, t.y3);
      i.closePath();
      break;
    }
    case "polygon":
    default: {
      let t = e;
      let points = t.points;
      if (!points?.length) break;
      i.moveTo(points[0], points[1]);
      for (let a = 2; a < points.length; a += 2) i.lineTo(points[a], points[a + 1]);
      if (t.closePath) {
        i.closePath();
      }
      break;
    }
  }
}
function addHolePaths(i, e) {
  if (!e?.length) return false;
  for (let t = 0; t < e.length; t++) {
    let r = e[t];
    if (!r?.shape) continue;
    let transform = r.transform;
    let s = transform && !transform.isIdentity();
    if (s) {
      i.save();
      i.transform(transform.a, transform.b, transform.c, transform.d, transform.tx, transform.ty);
    }
    buildShapePath(i, r.shape);
    if (s) {
      i.restore();
    }
  }
  return true;
}
function getCanvasStyle(i, e, t, r) {
  let fill = i.fill;
  if (fill instanceof PixiFillGradient) {
    fill.buildGradient();
    let texture = fill.texture;
    if (texture) {
      let tintedPattern = canvasUtils.getTintedPattern(texture, e);
      let c = t
        ? patternMatrix.copyFrom(t).scale(texture.source.pixelWidth, texture.source.pixelHeight)
        : patternMatrix.copyFrom(fill.transform);
      if (r && !i.textureSpace) {
        c.append(r);
      }
      canvasUtils.applyPatternTransform(tintedPattern, c);
      return tintedPattern;
    }
  }
  if (fill instanceof FillPattern) {
    let tintedPattern = canvasUtils.getTintedPattern(fill.texture, e);
    canvasUtils.applyPatternTransform(tintedPattern, fill.transform, false);
    return tintedPattern;
  }
  let texture = i.texture;
  if (texture && texture !== Texture.WHITE) {
    if (!texture.source.resource) return __I_r;
    let tintedPattern = canvasUtils.getTintedPattern(texture, e);
    let d = i.matrix;
    if (t) {
      let { resolution: source } = texture.source;
      d = patternMatrix.copyFrom(t);
      if (texture.rotate) {
        let { uvs: f, orig: l } = texture;
        d.prepend(__E_r.set(f.x1 - f.x0, f.y1 - f.y0, f.x3 - f.x0, f.y3 - f.y0, f.x0, f.y0).invert()).scale(
          l.width * source,
          l.height * source,
        );
      } else
        d.scale(texture.source.pixelWidth, texture.source.pixelHeight).translate(
          -texture.frame.x * source,
          -texture.frame.y * source,
        );
    }
    canvasUtils.applyPatternTransform(tintedPattern, d);
    return tintedPattern;
  }
  return colorToHex(e);
}
var __I_r;
var contextTransformMatrix;
var __x_r;
var __C_r;
var patternMatrix;
var __E_r;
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
  __I_r = "#808080";
  contextTransformMatrix = new Matrix();
  __x_r = new Matrix();
  __C_r = new Matrix();
  patternMatrix = new Matrix();
  __E_r = new Matrix();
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
    contextChange(e) {}
    execute(e, t) {
      let renderer = e.renderer;
      let canvasContext = renderer.canvasContext;
      let activeContext = canvasContext.activeContext;
      let groupTransform = t.groupTransform;
      let worldColor = renderer.globalUniforms.globalUniformData?.worldColor ?? 4294967295;
      let groupColorAlpha = t.groupColorAlpha;
      let f = ((worldColor >>> 24) & 255) / 255;
      let l = ((groupColorAlpha >>> 24) & 255) / 255;
      let alphaMultiplier = renderer.filter?.alphaMultiplier ?? 1;
      let _ = f * l * alphaMultiplier;
      if (_ <= 0) return;
      let u = worldColor & 16777215;
      let p = groupColorAlpha & 16777215;
      let m = bgr2rgb(multiplyHexColors(p, u));
      let v = renderer._roundPixels | t._roundPixels;
      activeContext.save();
      canvasContext.setContextTransform(groupTransform, v === 1);
      canvasContext.setBlendMode(t.groupBlendMode);
      let instructions = t.context.instructions;
      for (let i = 0; i < instructions.length; i++) {
        let C = instructions[i];
        if (C.action === "texture") {
          let data = C.data;
          let image = data.image;
          let J = image ? canvasUtils.getCanvasSource(image) : null;
          if (!J) continue;
          let ce = data.alpha * _;
          if (ce <= 0) continue;
          let Ue = multiplyHexColors(data.style, m);
          activeContext.globalAlpha = ce;
          let me = J;
          if (Ue !== 16777215) {
            me = canvasUtils.getTintedCanvas({ texture: image }, Ue);
          }
          let frame = image.frame;
          let resolution = image.source._resolution ?? image.source.resolution ?? 1;
          let q = frame.x * resolution;
          let pe = frame.y * resolution;
          let De = frame.width * resolution;
          let Oe = frame.height * resolution;
          if (me !== J) {
            q = 0;
            pe = 0;
          }
          let transform = data.transform;
          let wr = transform && !transform.isIdentity();
          let rotate = image.rotate;
          if (wr || rotate) {
            contextTransformMatrix.copyFrom(groupTransform);
            if (wr) {
              contextTransformMatrix.append(transform);
            }
            if (rotate) {
              groupD8.matrixAppendRotationInv(contextTransformMatrix, rotate, data.dx, data.dy, data.dw, data.dh);
            }
            canvasContext.setContextTransform(contextTransformMatrix, v === 1);
          } else {
            canvasContext.setContextTransform(groupTransform, v === 1);
          }
          activeContext.drawImage(
            me,
            q,
            pe,
            me === J ? De : me.width,
            me === J ? Oe : me.height,
            rotate ? 0 : data.dx,
            rotate ? 0 : data.dy,
            data.dw,
            data.dh,
          );
          if (wr || rotate) {
            canvasContext.setContextTransform(groupTransform, v === 1);
          }
          continue;
        }
        let data = C.data;
        let shapePath = data?.path?.shapePath;
        if (!shapePath?.shapePrimitives?.length) continue;
        let style = data.style;
        let S = multiplyHexColors(style.color, m);
        let V = style.alpha * _;
        if (V <= 0) continue;
        let z = C.action === "stroke";
        activeContext.globalAlpha = V;
        if (z) {
          let Y = style;
          activeContext.lineWidth = Y.width;
          activeContext.lineCap = Y.cap;
          activeContext.lineJoin = Y.join;
          activeContext.miterLimit = Y.miterLimit;
        }
        let shapePrimitives = shapePath.shapePrimitives;
        if (!z && data.hole?.shapePath?.shapePrimitives?.length) {
          let Y = shapePrimitives[shapePrimitives.length - 1];
          Y.holes = data.hole.shapePath.shapePrimitives;
        }
        for (let j = 0; j < shapePrimitives.length; j++) {
          let te = shapePrimitives[j];
          if (!te?.shape) continue;
          let transform = te.transform;
          let ce = transform && !transform.isIdentity();
          let Ue = style.texture && style.texture !== Texture.WHITE;
          let me = style.textureSpace === "global" ? transform : null;
          let Ye = Ue ? generateTextureMatrix(__x_r, style, te.shape, me) : null;
          let Ct = ce ? __C_r.copyFrom(groupTransform).append(transform) : groupTransform;
          let canvasStyle = getCanvasStyle(style, S, Ye, Ct);
          if (ce) {
            activeContext.save();
            activeContext.transform(transform.a, transform.b, transform.c, transform.d, transform.tx, transform.ty);
          }
          if (z) {
            let pe = style;
            if (pe.alignment !== 0.5 && !pe.pixelLine) {
              let Oe = [];
              let Ae = [];
              let wr = [];
              if (shapeBuilders[te.shape.type]?.build(te.shape, Oe)) {
                let closePath = te.shape.closePath ?? true;
                buildLine(Oe, pe, false, closePath, Ae, wr);
                activeContext.fillStyle = canvasStyle;
                fillTriangles(activeContext, Ae, wr);
              } else {
                activeContext.strokeStyle = canvasStyle;
                activeContext.beginPath();
                buildShapePath(activeContext, te.shape);
                activeContext.stroke();
              }
            } else {
              activeContext.strokeStyle = canvasStyle;
              activeContext.beginPath();
              buildShapePath(activeContext, te.shape);
              activeContext.stroke();
            }
          } else {
            activeContext.fillStyle = canvasStyle;
            activeContext.beginPath();
            buildShapePath(activeContext, te.shape);
            if (addHolePaths(activeContext, te.holes)) {
              activeContext.fill("evenodd");
            } else {
              activeContext.fill();
            }
          }
          if (ce) {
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
