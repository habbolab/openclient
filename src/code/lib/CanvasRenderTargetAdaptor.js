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
    init(e, t) {
      this._renderer = e;
      this._renderTargetSystem = t;
    }
    initGpuRenderTarget(e) {
      let t = e.colorTexture;
      let { canvas: r, context: a } = this._ensureCanvas(t);
      return { canvas: r, context: a, width: r.width, height: r.height };
    }
    resizeGpuRenderTarget(e) {
      let t = e.colorTexture;
      let { canvas: r } = this._ensureCanvas(t);
      r.width = e.pixelWidth;
      r.height = e.pixelHeight;
    }
    startRenderPass(e, t, r, a) {
      let s = this._renderTargetSystem.getGpuRenderTarget(e);
      this._renderer.canvasContext.activeContext = s.context;
      this._renderer.canvasContext.activeResolution = e.resolution;
      if (t) {
        this.clear(e, t, r, a);
      }
    }
    clear(e, t, r, a) {
      let o = this._renderTargetSystem.getGpuRenderTarget(e).context;
      let d = a || { x: 0, y: 0, width: e.pixelWidth, height: e.pixelHeight };
      o.setTransform(1, 0, 0, 1, 0, 0);
      o.clearRect(d.x, d.y, d.width, d.height);
      if (r) {
        let c = ___a.shared.setValue(r);
        if (c.alpha > 0) {
          o.globalAlpha = c.alpha;
          o.fillStyle = c.toHex();
          o.fillRect(d.x, d.y, d.width, d.height);
          o.globalAlpha = 1;
        }
      }
    }
    finishRenderPass() {}
    copyToTexture(e, t, r, a, s) {
      let d = this._renderTargetSystem.getGpuRenderTarget(e).canvas;
      let c = t.source;
      let { context: f } = this._ensureCanvas(c);
      let l = s?.x ?? 0;
      let b = s?.y ?? 0;
      f.drawImage(d, r.x, r.y, a.width, a.height, l, b, a.width, a.height);
      c.update();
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
      let r = t.getContext("2d");
      return { canvas: t, context: r };
    }
  };
});
