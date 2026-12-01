var SnowSplashVisualization = class SnowSplashVisualization extends RoomObjectSpriteVisualization {
  static {
    __name(this, "SnowSplashVisualization");
  }
  static FRAME_ASSET_NAMES = ["snowball_splash_1", "snowball_splash_2", "snowball_splash_3"];
  _frameNumber = 0;
  _snowballData = null;
  get isDone() {
    return this._frameNumber >= SnowSplashVisualization.FRAME_ASSET_NAMES.length;
  }
  initialize(e) {
    return e instanceof SnowballVisualizationData
      ? ((this._snowballData = e), this.createSprites(1), this.updateFrame(), true)
      : false;
  }
  dispose() {
    this._snowballData = null;
    super.dispose();
  }
  update(e, t, r, a) {
    this._frameNumber++;
    this.updateFrame();
  }
  updateFrame() {
    let e = this.getSprite(0);
    if (e == null) return;
    if (this.isDone) {
      e.asset = null;
      return;
    }
    let t = SnowSplashVisualization.FRAME_ASSET_NAMES[this._frameNumber] ?? "";
    let r = this._snowballData?.assets?.getAssetByName(t);
    e.asset = r?.content instanceof BitmapData ? r.content : null;
  }
};
