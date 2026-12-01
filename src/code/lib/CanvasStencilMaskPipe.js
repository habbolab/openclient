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
function buildStrokeMaskPath(i, e, t) {
  let r = [];
  let a = [];
  let s = [];
  if (!shapeBuilders[e.type]?.build(e, r)) return false;
  let d = e.closePath ?? true;
  buildLine(r, t, false, d, a, s);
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
    let a = r.transform;
    let s = a && !a.isIdentity();
    if (s) {
      i.save();
      i.transform(a.a, a.b, a.c, a.d, a.tx, a.ty);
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
    constructor(e) {
      this._warnedMaskTypes = new Set();
      this._canvasMaskStack = [];
      this._renderer = e;
    }
    push(e, t, r) {
      this._renderer.renderPipes.batch.break(r);
      r.add({
        renderPipeId: "stencilMask",
        action: "pushMaskBegin",
        mask: e,
        inverse: t._maskOptions.inverse,
        canBundle: false,
      });
    }
    pop(e, t, r) {
      this._renderer.renderPipes.batch.break(r);
      r.add({
        renderPipeId: "stencilMask",
        action: "popMaskEnd",
        mask: e,
        inverse: t._maskOptions.inverse,
        canBundle: false,
      });
    }
    execute(e) {
      if (e.action !== "pushMaskBegin" && e.action !== "popMaskEnd") return;
      let t = this._renderer;
      let r = t.canvasContext;
      let a = r?.activeContext;
      if (!a) return;
      if (e.action === "popMaskEnd") {
        if (this._canvasMaskStack.pop()) {
          a.restore();
        }
        return;
      }
      if (e.inverse) {
        this._warnOnce(
          "inverse",
          "CanvasRenderer: inverse masks are not supported on Canvas2D; ignoring inverse flag.",
        );
      }
      let s = e.mask.mask;
      if (!(s instanceof Graphics)) {
        this._warnOnce("nonGraphics", "CanvasRenderer: only Graphics masks are supported in Canvas2D; skipping mask.");
        this._canvasMaskStack.push(false);
        return;
      }
      let o = s;
      let d = o.context?.instructions;
      if (!d?.length) {
        this._canvasMaskStack.push(false);
        return;
      }
      a.save();
      r.setContextTransform(o.groupTransform, (t._roundPixels | o._roundPixels) === 1);
      a.beginPath();
      let c = false;
      let f = false;
      for (let l = 0; l < d.length; l++) {
        let b = d[l];
        let _ = b.action;
        if (_ !== "fill" && _ !== "stroke") continue;
        let u = b.data;
        let p = u?.path?.shapePath;
        if (!p?.shapePrimitives?.length) continue;
        let m = _ === "stroke";
        let v = p.shapePrimitives;
        for (let w = 0; w < v.length; w++) {
          let I = v[w];
          if (!I?.shape) continue;
          let C = I.transform;
          let E = C && !C.isIdentity();
          if (E) {
            a.save();
            a.transform(C.a, C.b, C.c, C.d, C.tx, C.ty);
          }
          if (m && u.style) {
            c = buildStrokeMaskPath(a, I.shape, u.style) || c;
          } else {
            stencilBuildShapePath(a, I.shape);
            f = stencilAddHolePaths(a, I.holes) || f;
            c = true;
          }
          if (E) {
            a.restore();
          }
        }
      }
      if (!c) {
        a.restore();
        this._canvasMaskStack.push(false);
        return;
      }
      if (f) {
        a.clip("evenodd");
      } else {
        a.clip();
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
