var CanvasRenderTargetAdaptor;
var initCanvasRenderTargetAdaptor = __esm(() => {
  "use strict";

  initColor();
  initDOMAdapter();
  initWarn();
  initCanvasSource();
  CanvasRenderTargetAdaptor = class {
    static {
      __name(this, "CanvasRenderTargetAdaptor");
    }
    init(renderer, renderTargetSystem) {
      this._renderer = renderer;
      this._renderTargetSystem = renderTargetSystem;
    }
    initGpuRenderTarget(renderTarget) {
      let colorTexture = renderTarget.colorTexture;
      let { canvas, context } = this._ensureCanvas(colorTexture);
      return { canvas, context, width: canvas.width, height: canvas.height };
    }
    resizeGpuRenderTarget(renderTarget) {
      let colorTexture = renderTarget.colorTexture;
      let { canvas } = this._ensureCanvas(colorTexture);
      canvas.width = renderTarget.pixelWidth;
      canvas.height = renderTarget.pixelHeight;
    }
    startRenderPass(renderTarget, clear, clearColor, viewport) {
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(renderTarget);
      this._renderer.canvasContext.activeContext = gpuRenderTarget.context;
      this._renderer.canvasContext.activeResolution = renderTarget.resolution;
      if (clear) {
        this.clear(renderTarget, clear, clearColor, viewport);
      }
    }
    clear(renderTarget, clear, clearColor, viewport) {
      let context = this._renderTargetSystem.getGpuRenderTarget(renderTarget).context;
      let rect = viewport || { x: 0, y: 0, width: renderTarget.pixelWidth, height: renderTarget.pixelHeight };
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(rect.x, rect.y, rect.width, rect.height);
      if (clearColor) {
        let color = ColorClass.shared.setValue(clearColor);
        if (color.alpha > 0) {
          context.globalAlpha = color.alpha;
          context.fillStyle = color.toHex();
          context.fillRect(rect.x, rect.y, rect.width, rect.height);
          context.globalAlpha = 1;
        }
      }
    }
    finishRenderPass() {}
    copyToTexture(renderTarget, texture, sourceOrigin, size, destinationOrigin) {
      let canvas = this._renderTargetSystem.getGpuRenderTarget(renderTarget).canvas;
      let source = texture.source;
      let { context: destinationContext } = this._ensureCanvas(source);
      let destinationX = destinationOrigin?.x ?? 0;
      let destinationY = destinationOrigin?.y ?? 0;
      destinationContext.drawImage(
        canvas,
        sourceOrigin.x,
        sourceOrigin.y,
        size.width,
        size.height,
        destinationX,
        destinationY,
        size.width,
        size.height,
      );
      source.update();
      return texture;
    }
    copyDepthTexture(renderTarget, texture, sourceOrigin, size, destinationOrigin) {
      warn("[CanvasRenderTargetAdaptor] copyDepthTexture is not supported in the canvas renderer");
    }
    destroyGpuRenderTarget(gpuRenderTarget) {}
    _ensureCanvas(source) {
      let canvas = source.resource;
      if (!canvas || !CanvasSource.test(canvas)) {
        canvas = DOMAdapter.get().createCanvas(source.pixelWidth, source.pixelHeight);
        source.resource = canvas;
      }
      if (canvas.width !== source.pixelWidth || canvas.height !== source.pixelHeight) {
        canvas.width = source.pixelWidth;
        canvas.height = source.pixelHeight;
      }
      let context = canvas.getContext("2d");
      return { canvas, context };
    }
  };
});
