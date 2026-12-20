function stencilBuildRoundedRectPath(i, e, t, r, a, s) {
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
function stencilBuildShapePath(i, e) {
  switch (e.type) {
    case "rectangle": {
      let t = e;
      i.rect(t.x, t.y, t.width, t.height);
      break;
    }
    case "roundedRectangle": {
      let t = e;
      stencilBuildRoundedRectPath(i, t.x, t.y, t.width, t.height, t.radius);
      break;
    }
    case "circle": {
      let t = e;
      i.moveTo(t.x + t.radius, t.y);
      i.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
      break;
    }
    case "ellipse": {
      let t = e;
      if (i.ellipse) {
        i.moveTo(t.x + t.halfWidth, t.y);
        i.ellipse(t.x, t.y, t.halfWidth, t.halfHeight, 0, 0, Math.PI * 2);
      } else {
        i.save();
        i.translate(t.x, t.y);
        i.scale(t.halfWidth, t.halfHeight);
        i.moveTo(1, 0);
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
function buildStrokeMaskPath(i, e, t) {
  let r = [];
  let a = [];
  let s = [];
  if (!shapeBuilders[e.type]?.build(e, r)) return false;
  let closePath = e.closePath ?? true;
  buildLine(r, t, false, closePath, a, s);
  for (let c = 0; c < s.length; c += 3) {
    let f = s[c] * 2;
    let l = s[c + 1] * 2;
    let b = s[c + 2] * 2;
    i.moveTo(a[f], a[f + 1]);
    i.lineTo(a[l], a[l + 1]);
    i.lineTo(a[b], a[b + 1]);
    i.closePath();
  }
  return true;
}
function stencilAddHolePaths(i, e) {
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
    stencilBuildShapePath(i, r.shape);
    if (s) {
      i.restore();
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
    push(mask, t, r) {
      this._renderer.renderPipes.batch.break(r);
      r.add({
        renderPipeId: "stencilMask",
        action: "pushMaskBegin",
        mask,
        inverse: t._maskOptions.inverse,
        canBundle: false,
      });
    }
    pop(mask, t, r) {
      this._renderer.renderPipes.batch.break(r);
      r.add({
        renderPipeId: "stencilMask",
        action: "popMaskEnd",
        mask,
        inverse: t._maskOptions.inverse,
        canBundle: false,
      });
    }
    execute(e) {
      if (e.action !== "pushMaskBegin" && e.action !== "popMaskEnd") return;
      let renderer = this._renderer;
      let canvasContext = renderer.canvasContext;
      let activeContext = canvasContext?.activeContext;
      if (!activeContext) return;
      if (e.action === "popMaskEnd") {
        if (this._canvasMaskStack.pop()) {
          activeContext.restore();
        }
        return;
      }
      if (e.inverse) {
        this._warnOnce(
          "inverse",
          "CanvasRenderer: inverse masks are not supported on Canvas2D; ignoring inverse flag.",
        );
      }
      let mask = e.mask.mask;
      if (!(mask instanceof Graphics)) {
        this._warnOnce("nonGraphics", "CanvasRenderer: only Graphics masks are supported in Canvas2D; skipping mask.");
        this._canvasMaskStack.push(false);
        return;
      }
      let o = mask;
      let instructions = o.context?.instructions;
      if (!instructions?.length) {
        this._canvasMaskStack.push(false);
        return;
      }
      activeContext.save();
      canvasContext.setContextTransform(o.groupTransform, (renderer._roundPixels | o._roundPixels) === 1);
      activeContext.beginPath();
      let c = false;
      let f = false;
      for (let i = 0; i < instructions.length; i++) {
        let b = instructions[i];
        let action = b.action;
        if (action !== "fill" && action !== "stroke") continue;
        let data = b.data;
        let shapePath = data?.path?.shapePath;
        if (!shapePath?.shapePrimitives?.length) continue;
        let m = action === "stroke";
        let shapePrimitives = shapePath.shapePrimitives;
        for (let j = 0; j < shapePrimitives.length; j++) {
          let I = shapePrimitives[j];
          if (!I?.shape) continue;
          let transform = I.transform;
          let W = transform && !transform.isIdentity();
          if (W) {
            activeContext.save();
            activeContext.transform(transform.a, transform.b, transform.c, transform.d, transform.tx, transform.ty);
          }
          if (m && data.style) {
            c = buildStrokeMaskPath(activeContext, I.shape, data.style) || c;
          } else {
            stencilBuildShapePath(activeContext, I.shape);
            f = stencilAddHolePaths(activeContext, I.holes) || f;
            c = true;
          }
          if (W) {
            activeContext.restore();
          }
        }
      }
      if (!c) {
        activeContext.restore();
        this._canvasMaskStack.push(false);
        return;
      }
      if (f) {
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
    _warnOnce(e, t) {
      if (!this._warnedMaskTypes.has(e)) {
        this._warnedMaskTypes.add(e);
        warn(t);
      }
    }
  };
  CanvasStencilMaskPipe.extension = { type: [ExtensionType.CanvasPipes], name: "stencilMask" };
});
