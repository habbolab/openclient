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
    constructor(renderer) {
      this.activeResolution = 1;
      this.smoothProperty = "imageSmoothingEnabled";
      this.blendModes = mapCanvasBlendModesToPixi();
      this._activeBlendMode = "normal";
      this._projTransform = null;
      this._outerBlend = false;
      this._warnedBlendModes = new Set();
      this._renderer = renderer;
    }
    resolutionChange(activeResolution) {
      this.activeResolution = activeResolution;
    }
    init() {
      let e = this._renderer.background.alpha < 1;
      this.rootContext = this._renderer.canvas.getContext("2d", { alpha: e });
      this.activeContext = this.rootContext;
      this.activeResolution = this._renderer.resolution;
      if (!this.rootContext.imageSmoothingEnabled) {
        let rootContext = this.rootContext;
        if (rootContext.webkitImageSmoothingEnabled) {
          this.smoothProperty = "webkitImageSmoothingEnabled";
        } else {
          if (rootContext.mozImageSmoothingEnabled) {
            this.smoothProperty = "mozImageSmoothingEnabled";
          } else {
            if (rootContext.oImageSmoothingEnabled) {
              this.smoothProperty = "oImageSmoothingEnabled";
            } else {
              if (rootContext.msImageSmoothingEnabled) {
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
      let projTransform = this._projTransform;
      let activeResolution = this.activeResolution;
      r = r || activeResolution;
      if (projTransform) {
        let shared = Matrix.shared;
        shared.copyFrom(o);
        shared.prepend(projTransform);
        o = shared;
      }
      if (t) {
        this.activeContext.setTransform(
          o.a * r,
          o.b * r,
          o.c * r,
          o.d * r,
          (o.tx * activeResolution) | 0,
          (o.ty * activeResolution) | 0,
        );
      } else {
        this.activeContext.setTransform(
          o.a * r,
          o.b * r,
          o.c * r,
          o.d * r,
          o.tx * activeResolution,
          o.ty * activeResolution,
        );
      }
    }
    clear(e, t) {
      let activeContext = this.activeContext;
      let renderer = this._renderer;
      activeContext.clearRect(0, 0, renderer.width, renderer.height);
      if (e) {
        let s = ___a.shared.setValue(e);
        activeContext.globalAlpha = t ?? s.alpha;
        activeContext.fillStyle = s.toHex();
        activeContext.fillRect(0, 0, renderer.width, renderer.height);
        activeContext.globalAlpha = 1;
      }
    }
    setBlendMode(activeBlendMode) {
      let t = this.blendModes[activeBlendMode];
      if (!(
        this._activeBlendMode === activeBlendMode &&
        this.activeContext.globalCompositeOperation === (t || "source-over")
      )) {
        this._activeBlendMode = activeBlendMode;
        this._outerBlend = false;
        if (!t) {
          if (!this._warnedBlendModes.has(activeBlendMode)) {
            console.warn(
              `CanvasRenderer: blend mode "${activeBlendMode}" is not supported in Canvas2D; falling back to "source-over".`,
            );
            this._warnedBlendModes.add(activeBlendMode);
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
