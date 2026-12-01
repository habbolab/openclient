var applyPlaneMaskToTexture = class {
  static {
    __name(this, "applyPlaneMaskToTexture");
  }
  _pool = new TexturePoolClass();
  clear() {
    this._pool.clear();
  }
  applyMask(e, t) {
    let r = getApplicationRenderer();
    if (r == null) return false;
    if ("canvasContext" in r) {
      let c = r.renderTarget;
      let f = c.getGpuRenderTarget(c.getRenderTarget(e));
      let l = c.getGpuRenderTarget(c.getRenderTarget(t));
      let b = f.context.getImageData(0, 0, f.width, f.height);
      let _ = l.context.getImageData(0, 0, f.width, f.height).data;
      for (let u = 0; u < b.data.length; u += 4) {
        let p = b.data[u + 3];
        let m = _[u + 3] / 255;
        b.data[u + 3] = p + m * (Math.min(p, _[u]) - p);
      }
      f.context.putImageData(b, 0, 0);
      e.source.update();
      return true;
    }
    let a = this._pool.getOptimalTexture({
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
      r.render({ container: o, target: a, clear: true });
      d = new Sprite(a);
      r.render({ container: d, target: e, clear: true });
      return true;
    } finally {
      if (o != null) {
        o.filters = null;
        o.destroy();
      }
      d?.destroy();
      s?.destroy();
      this._pool.returnTexture(a);
    }
  }
};
