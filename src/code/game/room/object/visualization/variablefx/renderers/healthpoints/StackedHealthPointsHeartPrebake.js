var StackedHealthPointsHeartPrebake = class {
  constructor(assets) {
    this._assets = assets;
    this.heartWidth = assets.background.width;
    this.heartHeight = assets.background.height;
  }
  static {
    __name(this, "StackedHealthPointsHeartPrebake");
  }
  heartHeight;
  heartWidth;
  _heartPrebakesByArgb = {};
  getOrCreateHeartPrebake(e) {
    let t = String(e >>> 0);
    return this._heartPrebakesByArgb[t] ?? (this._heartPrebakesByArgb[t] = this.createHeartPrebake(e));
  }
  dispose() {
    for (let e of Object.values(this._heartPrebakesByArgb)) e.dispose();
    this._heartPrebakesByArgb = {};
    this._assets = null;
  }
  createHeartPrebake(e) {
    let bitmapData = new BitmapData(this.heartWidth, this.heartHeight, true, 0);
    let assets = this._assets;
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawTintedLayer(assets.background, 0, 0, e, BlendMode.NORMAL, 255);
      if (assets.metallic != null) {
        variableFxBitmapComposer.drawLayer(assets.metallic, 0, 0, BlendMode.ADD, 255);
      }
      for (let s of assets.overlays) variableFxBitmapComposer.drawLayer(s.layer, 0, 0, s.blendMode, 255);
    } finally {
      bitmapData.unlock();
    }
    return bitmapData;
  }
};
