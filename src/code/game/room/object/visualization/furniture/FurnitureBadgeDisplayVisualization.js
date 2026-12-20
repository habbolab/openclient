var FurnitureBadgeDisplayVisualization = class FurnitureBadgeDisplayVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureBadgeDisplayVisualization");
  }
  static BADGE_SPRITE_TAG = "BADGE";
  _badgeAssetNameNormalScale = "";
  _badgeAssetNameSmallScale = "";
  _badgeVisibleInState = -1;
  updateModel(e) {
    let t = super.updateModel(e);
    let model = this.object?.getModel();
    if (
      model != null &&
      !Number.isNaN(model.getNumber(RoomObjectVariableEnum.FURNITURE_BADGE_IMAGE_STATUS)) &&
      model.getNumber(RoomObjectVariableEnum.FURNITURE_BADGE_IMAGE_STATUS) !== 0 &&
      this._badgeAssetNameNormalScale.length === 0
    ) {
      this._badgeAssetNameNormalScale = model.getString(RoomObjectVariableEnum.FURNITURE_BADGE_ASSET_NAME);
      if (this._badgeAssetNameSmallScale.length === 0) {
        this._badgeAssetNameSmallScale = `${this._badgeAssetNameNormalScale}_32`;
      }
      if (model.hasNumber(RoomObjectVariableEnum.FURNITURE_BADGE_VISIBLE_IN_STATE)) {
        this._badgeVisibleInState = model.getNumber(RoomObjectVariableEnum.FURNITURE_BADGE_VISIBLE_IN_STATE);
      }
      t = true;
    }
    return t;
  }
  getSpriteAssetName(e, t) {
    return this.getSpriteTag(e, this.direction, t) !== FurnitureBadgeDisplayVisualization.BADGE_SPRITE_TAG ||
      (this._badgeVisibleInState !== -1 && (this.object?.getState(0) ?? 0) !== this._badgeVisibleInState)
      ? super.getSpriteAssetName(e, t)
      : e === 32
        ? this._badgeAssetNameSmallScale
        : this._badgeAssetNameNormalScale;
  }
  getSpriteXOffset(e, t, r) {
    let a = super.getSpriteXOffset(e, t, r);
    if (this.getSpriteTag(e, t, r) === FurnitureBadgeDisplayVisualization.BADGE_SPRITE_TAG) {
      let asset = this.getAsset(e === 32 ? this._badgeAssetNameSmallScale : this._badgeAssetNameNormalScale, r);
      if (asset != null) {
        if (e === 64) {
          a += (40 - asset.width) / 2;
          if (t === 2 && (this.type === "china_c24_resolution1" || this.type === "china_c24_resolution2")) {
            a -= 40;
          }
        } else {
          a += (20 - asset.width) / 2;
        }
      }
    }
    return a;
  }
  getSpriteYOffset(e, t, r) {
    let a = super.getSpriteYOffset(e, t, r);
    if (this.getSpriteTag(e, t, r) === FurnitureBadgeDisplayVisualization.BADGE_SPRITE_TAG) {
      let asset = this.getAsset(e === 32 ? this._badgeAssetNameSmallScale : this._badgeAssetNameNormalScale, r);
      if (asset != null) {
        a += e === 64 ? (40 - asset.height) / 2 : (20 - asset.height) / 2;
      }
    }
    return a;
  }
  getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite) {
    return roomObjectSprite.tag === FurnitureBadgeDisplayVisualization.BADGE_SPRITE_TAG
      ? `%image.library.url%album1584/${roomObjectSprite.assetName.replace("badge_", "")}.png`
      : super.getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite);
  }
};
