var canvasContextTempMatrix;
var CanvasContextSystem;
var initCanvasContextSystem = __esm(() => {
  "use strict";

  initColor();
  initExtensions();
  initMatrix();
  initMapCanvasBlendModesToPixi();
  canvasContextTempMatrix = new Matrix();
  CanvasContextSystem = class {
    static {
      __name(this, "CanvasContextSystem");
    }
    constructor(e) {
      this.activeResolution = 1;
      this.smoothProperty = "imageSmoothingEnabled";
      this.blendModes = mapCanvasBlendModesToPixi();
      this._activeBlendMode = "normal";
      this._projTransform = null;
      this._outerBlend = false;
      this._warnedBlendModes = new Set();
      this._renderer = e;
    }
    resolutionChange(e) {
      this.activeResolution = e;
    }
    init() {
      let e = this._renderer.background.alpha < 1;
      this.rootContext = this._renderer.canvas.getContext("2d", { alpha: e });
      this.activeContext = this.rootContext;
      this.activeResolution = this._renderer.resolution;
      if (!this.rootContext.imageSmoothingEnabled) {
        let t = this.rootContext;
        if (t.webkitImageSmoothingEnabled) {
          this.smoothProperty = "webkitImageSmoothingEnabled";
        } else {
          if (t.mozImageSmoothingEnabled) {
            this.smoothProperty = "mozImageSmoothingEnabled";
          } else {
            if (t.oImageSmoothingEnabled) {
              this.smoothProperty = "oImageSmoothingEnabled";
            } else {
              if (t.msImageSmoothingEnabled) {
                this.smoothProperty = "msImageSmoothingEnabled";
              }
            }
          }
        }
      }
    }
    setContextTransform(e, t, r, a) {
      let s = a
        ? Matrix.IDENTITY
        : this._renderer.globalUniforms.globalUniformData?.worldTransformMatrix || Matrix.IDENTITY;
      let o = canvasContextTempMatrix;
      o.copyFrom(s);
      o.append(e);
      let d = this._projTransform;
      let c = this.activeResolution;
      r = r || c;
      if (d) {
        let f = Matrix.shared;
        f.copyFrom(o);
        f.prepend(d);
        o = f;
      }
      if (t) {
        this.activeContext.setTransform(o.a * r, o.b * r, o.c * r, o.d * r, (o.tx * c) | 0, (o.ty * c) | 0);
      } else {
        this.activeContext.setTransform(o.a * r, o.b * r, o.c * r, o.d * r, o.tx * c, o.ty * c);
      }
    }
    clear(e, t) {
      let r = this.activeContext;
      let a = this._renderer;
      r.clearRect(0, 0, a.width, a.height);
      if (e) {
        let s = ___a.shared.setValue(e);
        r.globalAlpha = t ?? s.alpha;
        r.fillStyle = s.toHex();
        r.fillRect(0, 0, a.width, a.height);
        r.globalAlpha = 1;
      }
    }
    setBlendMode(e) {
      let t = this.blendModes[e];
      if (!(this._activeBlendMode === e && this.activeContext.globalCompositeOperation === (t || "source-over"))) {
        this._activeBlendMode = e;
        this._outerBlend = false;
        if (!t) {
          if (!this._warnedBlendModes.has(e)) {
            console.warn(
              `CanvasRenderer: blend mode "${e}" is not supported in Canvas2D; falling back to "source-over".`,
            );
            this._warnedBlendModes.add(e);
          }
          this.activeContext.globalCompositeOperation = "source-over";
          return;
        }
        this.activeContext.globalCompositeOperation = t;
      }
    }
    destroy() {
      this.rootContext = null;
      this.activeContext = null;
      this._warnedBlendModes.clear();
    }
  };
  CanvasContextSystem.extension = { type: [ExtensionType.CanvasSystem], name: "canvasContext" };
});
