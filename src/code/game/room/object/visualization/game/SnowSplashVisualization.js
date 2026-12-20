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
  initialize(snowballData) {
    return snowballData instanceof SnowballVisualizationData
      ? ((this._snowballData = snowballData), this.createSprites(1), this.updateFrame(), true)
      : false;
  }
  dispose() {
    this._snowballData = null;
    super.dispose();
  }
  update(roomGeometry, time, update, skipUpdate) {
    this._frameNumber++;
    this.updateFrame();
  }
  updateFrame() {
    let sprite = this.getSprite(0);
    if (sprite == null) return;
    if (this.isDone) {
      sprite.asset = null;
      return;
    }
    let assetName = SnowSplashVisualization.FRAME_ASSET_NAMES[this._frameNumber] ?? "";
    let frameAsset = this._snowballData?.assets?.getAssetByName(assetName);
    sprite.asset = frameAsset?.content instanceof BitmapData ? frameAsset.content : null;
  }
};
