var SnowballVisualization = class SnowballVisualization extends RoomObjectSpriteVisualization {
  static {
    __name(this, "SnowballVisualization");
  }
  static SNOWBALL_ASSET_NAME = "snowball_small_png";
  static SNOWBALL_SHADOW_ASSET_NAME = "snowball_small_shadow_png";
  static HEIGHT_OFFSET_MULTIPLIER = 16;
  _snowballData = null;
  initialize(snowballData) {
    if (!(snowballData instanceof SnowballVisualizationData)) return false;
    this._snowballData = snowballData;
    this.createSprites(2);
    let sprite = this.getSprite(0);
    let shadowSprite = this.getSprite(1);
    let snowballAsset = snowballData.assets?.getAssetByName(SnowballVisualization.SNOWBALL_ASSET_NAME);
    let shadowAsset = snowballData.assets?.getAssetByName(SnowballVisualization.SNOWBALL_SHADOW_ASSET_NAME);
    if (sprite != null && snowballAsset?.content instanceof BitmapData) {
      sprite.asset = snowballAsset.content;
    }
    if (shadowSprite != null && shadowAsset?.content instanceof BitmapData) {
      shadowSprite.asset = shadowAsset.content;
      shadowSprite.alpha = 100;
      shadowSprite.relativeDepth = 1;
    }
    return true;
  }
  dispose() {
    this._snowballData = null;
    super.dispose();
  }
  update(roomGeometry, time, update, skipUpdate) {
    let sprite = this.getSprite(1);
    let locationZ = this.object?.getLocation()?.z ?? 0;
    if (sprite != null) {
      sprite.offsetY = locationZ * SnowballVisualization.HEIGHT_OFFSET_MULTIPLIER;
      sprite.alpha = Math.max(0, 100 - sprite.offsetY / 10);
    }
  }
};
