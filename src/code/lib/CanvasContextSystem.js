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
      let hasAlpha = this._renderer.background.alpha < 1;
      this.rootContext = this._renderer.canvas.getContext("2d", { alpha: hasAlpha });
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
    setContextTransform(transform, roundPixels, resolution, ignoreWorldTransform) {
      let worldTransform = ignoreWorldTransform
        ? Matrix.IDENTITY
        : this._renderer.globalUniforms.globalUniformData?.worldTransformMatrix || Matrix.IDENTITY;
      let combinedTransform = canvasContextTempMatrix;
      combinedTransform.copyFrom(worldTransform);
      combinedTransform.append(transform);
      let projTransform = this._projTransform;
      let activeResolution = this.activeResolution;
      resolution = resolution || activeResolution;
      if (projTransform) {
        let shared = Matrix.shared;
        shared.copyFrom(combinedTransform);
        shared.prepend(projTransform);
        combinedTransform = shared;
      }
      if (roundPixels) {
        this.activeContext.setTransform(
          combinedTransform.a * resolution,
          combinedTransform.b * resolution,
          combinedTransform.c * resolution,
          combinedTransform.d * resolution,
          (combinedTransform.tx * activeResolution) | 0,
          (combinedTransform.ty * activeResolution) | 0,
        );
      } else {
        this.activeContext.setTransform(
          combinedTransform.a * resolution,
          combinedTransform.b * resolution,
          combinedTransform.c * resolution,
          combinedTransform.d * resolution,
          combinedTransform.tx * activeResolution,
          combinedTransform.ty * activeResolution,
        );
      }
    }
    clear(clearColor, alpha) {
      let activeContext = this.activeContext;
      let renderer = this._renderer;
      activeContext.clearRect(0, 0, renderer.width, renderer.height);
      if (clearColor) {
        let color = ColorClass.shared.setValue(clearColor);
        activeContext.globalAlpha = alpha ?? color.alpha;
        activeContext.fillStyle = color.toHex();
        activeContext.fillRect(0, 0, renderer.width, renderer.height);
        activeContext.globalAlpha = 1;
      }
    }
    setBlendMode(activeBlendMode) {
      let canvasBlendMode = this.blendModes[activeBlendMode];
      if (!(
        this._activeBlendMode === activeBlendMode &&
        this.activeContext.globalCompositeOperation === (canvasBlendMode || "source-over")
      )) {
        this._activeBlendMode = activeBlendMode;
        this._outerBlend = false;
        if (!canvasBlendMode) {
          if (!this._warnedBlendModes.has(activeBlendMode)) {
            console.warn(
              `CanvasRenderer: blend mode "${activeBlendMode}" is not supported in Canvas2D; falling back to "source-over".`,
            );
            this._warnedBlendModes.add(activeBlendMode);
          }
          this.activeContext.globalCompositeOperation = "source-over";
          return;
        }
        this.activeContext.globalCompositeOperation = canvasBlendMode;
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
