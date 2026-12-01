var SnowballVisualization = class SnowballVisualization extends RoomObjectSpriteVisualization {
  static {
    __name(this, "SnowballVisualization");
  }
  static SNOWBALL_ASSET_NAME = "snowball_small_png";
  static SNOWBALL_SHADOW_ASSET_NAME = "snowball_small_shadow_png";
  static HEIGHT_OFFSET_MULTIPLIER = 16;
  _snowballData = null;
  initialize(e) {
    if (!(e instanceof SnowballVisualizationData)) return false;
    this._snowballData = e;
    this.createSprites(2);
    let t = this.getSprite(0);
    let r = this.getSprite(1);
    let a = e.assets?.getAssetByName(SnowballVisualization.SNOWBALL_ASSET_NAME);
    let s = e.assets?.getAssetByName(SnowballVisualization.SNOWBALL_SHADOW_ASSET_NAME);
    if (t != null && a?.content instanceof BitmapData) {
      t.asset = a.content;
    }
    if (r != null && s?.content instanceof BitmapData) {
      r.asset = s.content;
      r.alpha = 100;
      r.relativeDepth = 1;
    }
    return true;
  }
  dispose() {
    this._snowballData = null;
    super.dispose();
  }
  update(e, t, r, a) {
    let s = this.getSprite(1);
    let o = this.object?.getLocation()?.z ?? 0;
    if (s != null) {
      s.offsetY = o * SnowballVisualization.HEIGHT_OFFSET_MULTIPLIER;
      s.alpha = Math.max(0, 100 - s.offsetY / 10);
    }
  }
};
