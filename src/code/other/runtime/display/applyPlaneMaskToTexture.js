var applyPlaneMaskToTexture = class {
  static {
    __name(this, "applyPlaneMaskToTexture");
  }
  _pool = new TexturePoolClass();
  clear() {
    this._pool.clear();
  }
  applyMask(e, t) {
    let applicationRenderer = getApplicationRenderer();
    if (applicationRenderer == null) return false;
    if ("canvasContext" in applicationRenderer) {
      let renderTarget = applicationRenderer.renderTarget;
      let gpuRenderTarget = renderTarget.getGpuRenderTarget(renderTarget.getRenderTarget(e));
      let gpuRenderTarget2 = renderTarget.getGpuRenderTarget(renderTarget.getRenderTarget(t));
      let imageData = gpuRenderTarget.context.getImageData(0, 0, gpuRenderTarget.width, gpuRenderTarget.height);
      let data = gpuRenderTarget2.context.getImageData(0, 0, gpuRenderTarget.width, gpuRenderTarget.height).data;
      for (let i = 0; i < imageData.data.length; i += 4) {
        let p = imageData.data[i + 3];
        let m = data[i + 3] / 255;
        imageData.data[i + 3] = p + m * (Math.min(p, data[i]) - p);
      }
      gpuRenderTarget.context.putImageData(imageData, 0, 0);
      e.source.update();
      return true;
    }
    let optimalTexture = this._pool.getOptimalTexture({
      width: e.width,
      height: e.height,
      resolution: e.source.resolution,
      scaleMode: "nearest",
    });
    let s = null;
    let o = null;
    let d = null;
    try {
      s = new RoomPlaneMaskCombineFilter(t);
      o = new Sprite(e);
      o.filters = [s];
      applicationRenderer.render({ container: o, target: optimalTexture, clear: true });
      d = new Sprite(optimalTexture);
      applicationRenderer.render({ container: d, target: e, clear: true });
      return true;
    } finally {
      if (o != null) {
        o.filters = null;
        o.destroy();
      }
      d?.destroy();
      s?.destroy();
      this._pool.returnTexture(optimalTexture);
    }
  }
};
