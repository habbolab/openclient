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
  getOrCreateHeartPrebake(fillArgb) {
    let argbKey = String(fillArgb >>> 0);
    return (
      this._heartPrebakesByArgb[argbKey] ?? (this._heartPrebakesByArgb[argbKey] = this.createHeartPrebake(fillArgb))
    );
  }
  dispose() {
    for (let heartPrebake of Object.values(this._heartPrebakesByArgb)) heartPrebake.dispose();
    this._heartPrebakesByArgb = {};
    this._assets = null;
  }
  createHeartPrebake(fillArgb) {
    let bitmapData = new BitmapData(this.heartWidth, this.heartHeight, true, 0);
    let assets = this._assets;
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawTintedLayer(assets.background, 0, 0, fillArgb, BlendMode.NORMAL, 255);
      if (assets.metallic != null) {
        variableFxBitmapComposer.drawLayer(assets.metallic, 0, 0, BlendMode.ADD, 255);
      }
      for (let overlay of assets.overlays)
        variableFxBitmapComposer.drawLayer(overlay.layer, 0, 0, overlay.blendMode, 255);
    } finally {
      bitmapData.unlock();
    }
    return bitmapData;
  }
};
