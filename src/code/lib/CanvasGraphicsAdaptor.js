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
      let r = t.points;
      if (!r?.length) break;
      i.moveTo(r[0], r[1]);
      for (let a = 2; a < r.length; a += 2) i.lineTo(r[a], r[a + 1]);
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
    let a = r.transform;
    let s = a && !a.isIdentity();
    if (s) {
      i.save();
      i.transform(a.a, a.b, a.c, a.d, a.tx, a.ty);
    }
    buildShapePath(i, r.shape);
    if (s) {
      i.restore();
    }
  }
  return true;
}
function getCanvasStyle(i, e, t, r) {
  let a = i.fill;
  if (a instanceof PixiFillGradient) {
    a.buildGradient();
    let o = a.texture;
    if (o) {
      let d = canvasUtils.getTintedPattern(o, e);
      let c = t
        ? patternMatrix.copyFrom(t).scale(o.source.pixelWidth, o.source.pixelHeight)
        : patternMatrix.copyFrom(a.transform);
      if (r && !i.textureSpace) {
        c.append(r);
      }
      canvasUtils.applyPatternTransform(d, c);
      return d;
    }
  }
  if (a instanceof FillPattern) {
    let o = canvasUtils.getTintedPattern(a.texture, e);
    canvasUtils.applyPatternTransform(o, a.transform, false);
    return o;
  }
  let s = i.texture;
  if (s && s !== Texture.WHITE) {
    if (!s.source.resource) return __I_r;
    let o = canvasUtils.getTintedPattern(s, e);
    let d = i.matrix;
    if (t) {
      let { resolution: c } = s.source;
      d = patternMatrix.copyFrom(t);
      if (s.rotate) {
        let { uvs: f, orig: l } = s;
        d.prepend(__E_r.set(f.x1 - f.x0, f.y1 - f.y0, f.x3 - f.x0, f.y3 - f.y0, f.x0, f.y0).invert()).scale(
          l.width * c,
          l.height * c,
        );
      } else d.scale(s.source.pixelWidth, s.source.pixelHeight).translate(-s.frame.x * c, -s.frame.y * c);
    }
    canvasUtils.applyPatternTransform(o, d);
    return o;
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
      let r = e.renderer;
      let a = r.canvasContext;
      let s = a.activeContext;
      let o = t.groupTransform;
      let d = r.globalUniforms.globalUniformData?.worldColor ?? 4294967295;
      let c = t.groupColorAlpha;
      let f = ((d >>> 24) & 255) / 255;
      let l = ((c >>> 24) & 255) / 255;
      let b = r.filter?.alphaMultiplier ?? 1;
      let _ = f * l * b;
      if (_ <= 0) return;
      let u = d & 16777215;
      let p = c & 16777215;
      let m = bgr2rgb(multiplyHexColors(p, u));
      let v = r._roundPixels | t._roundPixels;
      s.save();
      a.setContextTransform(o, v === 1);
      a.setBlendMode(t.groupBlendMode);
      let w = t.context.instructions;
      for (let I = 0; I < w.length; I++) {
        let C = w[I];
        if (C.action === "texture") {
          let X = C.data;
          let ee = X.image;
          let te = ee ? canvasUtils.getCanvasSource(ee) : null;
          if (!te) continue;
          let oe = X.alpha * _;
          if (oe <= 0) continue;
          let He = multiplyHexColors(X.style, m);
          s.globalAlpha = oe;
          let le = te;
          if (He !== 16777215) {
            le = canvasUtils.getTintedCanvas({ texture: ee }, He);
          }
          let Qe = ee.frame;
          let wt = ee.source._resolution ?? ee.source.resolution ?? 1;
          let q = Qe.x * wt;
          let _e = Qe.y * wt;
          let Se = Qe.width * wt;
          let Pe = Qe.height * wt;
          if (le !== te) {
            q = 0;
            _e = 0;
          }
          let Ee = X.transform;
          let pr = Ee && !Ee.isIdentity();
          let lr = ee.rotate;
          if (pr || lr) {
            contextTransformMatrix.copyFrom(o);
            if (pr) {
              contextTransformMatrix.append(Ee);
            }
            if (lr) {
              groupD8.matrixAppendRotationInv(contextTransformMatrix, lr, X.dx, X.dy, X.dw, X.dh);
            }
            a.setContextTransform(contextTransformMatrix, v === 1);
          } else {
            a.setContextTransform(o, v === 1);
          }
          s.drawImage(
            le,
            q,
            _e,
            le === te ? Se : le.width,
            le === te ? Pe : le.height,
            lr ? 0 : X.dx,
            lr ? 0 : X.dy,
            X.dw,
            X.dh,
          );
          if (pr || lr) {
            a.setContextTransform(o, v === 1);
          }
          continue;
        }
        let E = C.data;
        let R = E?.path?.shapePath;
        if (!R?.shapePrimitives?.length) continue;
        let k = E.style;
        let S = multiplyHexColors(k.color, m);
        let G = k.alpha * _;
        if (G <= 0) continue;
        let z = C.action === "stroke";
        s.globalAlpha = G;
        if (z) {
          let X = k;
          s.lineWidth = X.width;
          s.lineCap = X.cap;
          s.lineJoin = X.join;
          s.miterLimit = X.miterLimit;
        }
        let Y = R.shapePrimitives;
        if (!z && E.hole?.shapePath?.shapePrimitives?.length) {
          let X = Y[Y.length - 1];
          X.holes = E.hole.shapePath.shapePrimitives;
        }
        for (let X = 0; X < Y.length; X++) {
          let ee = Y[X];
          if (!ee?.shape) continue;
          let te = ee.transform;
          let oe = te && !te.isIdentity();
          let He = k.texture && k.texture !== Texture.WHITE;
          let le = k.textureSpace === "global" ? te : null;
          let Qe = He ? generateTextureMatrix(__x_r, k, ee.shape, le) : null;
          let wt = oe ? __C_r.copyFrom(o).append(te) : o;
          let q = getCanvasStyle(k, S, Qe, wt);
          if (oe) {
            s.save();
            s.transform(te.a, te.b, te.c, te.d, te.tx, te.ty);
          }
          if (z) {
            let _e = k;
            if (_e.alignment !== 0.5 && !_e.pixelLine) {
              let Pe = [];
              let Ee = [];
              let pr = [];
              if (shapeBuilders[ee.shape.type]?.build(ee.shape, Pe)) {
                let Ji = ee.shape.closePath ?? true;
                buildLine(Pe, _e, false, Ji, Ee, pr);
                s.fillStyle = q;
                fillTriangles(s, Ee, pr);
              } else {
                s.strokeStyle = q;
                s.beginPath();
                buildShapePath(s, ee.shape);
                s.stroke();
              }
            } else {
              s.strokeStyle = q;
              s.beginPath();
              buildShapePath(s, ee.shape);
              s.stroke();
            }
          } else {
            s.fillStyle = q;
            s.beginPath();
            buildShapePath(s, ee.shape);
            if (addHolePaths(s, ee.holes)) {
              s.fill("evenodd");
            } else {
              s.fill();
            }
          }
          if (oe) {
            s.restore();
          }
        }
      }
      s.restore();
    }
    destroy() {
      this.shader = null;
    }
  };
  CanvasGraphicsAdaptor.extension = { type: [ExtensionType.CanvasPipesAdaptor], name: "graphics" };
});
