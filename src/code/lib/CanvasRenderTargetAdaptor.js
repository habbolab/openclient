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
    initGpuRenderTarget(e) {
      let colorTexture = e.colorTexture;
      let { canvas: r, context: a } = this._ensureCanvas(colorTexture);
      return { canvas: r, context: a, width: r.width, height: r.height };
    }
    resizeGpuRenderTarget(e) {
      let colorTexture = e.colorTexture;
      let { canvas: r } = this._ensureCanvas(colorTexture);
      r.width = e.pixelWidth;
      r.height = e.pixelHeight;
    }
    startRenderPass(e, t, r, a) {
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(e);
      this._renderer.canvasContext.activeContext = gpuRenderTarget.context;
      this._renderer.canvasContext.activeResolution = e.resolution;
      if (t) {
        this.clear(e, t, r, a);
      }
    }
    clear(e, t, r, a) {
      let context = this._renderTargetSystem.getGpuRenderTarget(e).context;
      let d = a || { x: 0, y: 0, width: e.pixelWidth, height: e.pixelHeight };
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(d.x, d.y, d.width, d.height);
      if (r) {
        let c = ___a.shared.setValue(r);
        if (c.alpha > 0) {
          context.globalAlpha = c.alpha;
          context.fillStyle = c.toHex();
          context.fillRect(d.x, d.y, d.width, d.height);
          context.globalAlpha = 1;
        }
      }
    }
    finishRenderPass() {}
    copyToTexture(e, t, r, a, s) {
      let canvas = this._renderTargetSystem.getGpuRenderTarget(e).canvas;
      let source = t.source;
      let { context: f } = this._ensureCanvas(source);
      let l = s?.x ?? 0;
      let b = s?.y ?? 0;
      f.drawImage(canvas, r.x, r.y, a.width, a.height, l, b, a.width, a.height);
      source.update();
      return t;
    }
    copyDepthTexture(e, t, r, a, s) {
      warn("[CanvasRenderTargetAdaptor] copyDepthTexture is not supported in the canvas renderer");
    }
    destroyGpuRenderTarget(e) {}
    _ensureCanvas(e) {
      let t = e.resource;
      if (!t || !CanvasSource.test(t)) {
        t = DOMAdapter.get().createCanvas(e.pixelWidth, e.pixelHeight);
        e.resource = t;
      }
      if (t.width !== e.pixelWidth || t.height !== e.pixelHeight) {
        t.width = e.pixelWidth;
        t.height = e.pixelHeight;
      }
      let context = t.getContext("2d");
      return { canvas: t, context };
    }
  };
});
