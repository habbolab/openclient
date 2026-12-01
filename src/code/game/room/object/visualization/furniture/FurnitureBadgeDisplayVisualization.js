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
    let r = this.object?.getModel();
    if (
      r != null &&
      !Number.isNaN(r.getNumber(RoomObjectVariableEnum.FURNITURE_BADGE_IMAGE_STATUS)) &&
      r.getNumber(RoomObjectVariableEnum.FURNITURE_BADGE_IMAGE_STATUS) !== 0 &&
      this._badgeAssetNameNormalScale.length === 0
    ) {
      this._badgeAssetNameNormalScale = r.getString(RoomObjectVariableEnum.FURNITURE_BADGE_ASSET_NAME);
      if (this._badgeAssetNameSmallScale.length === 0) {
        this._badgeAssetNameSmallScale = `${this._badgeAssetNameNormalScale}_32`;
      }
      if (r.hasNumber(RoomObjectVariableEnum.FURNITURE_BADGE_VISIBLE_IN_STATE)) {
        this._badgeVisibleInState = r.getNumber(RoomObjectVariableEnum.FURNITURE_BADGE_VISIBLE_IN_STATE);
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
      let s = this.getAsset(e === 32 ? this._badgeAssetNameSmallScale : this._badgeAssetNameNormalScale, r);
      if (s != null) {
        if (e === 64) {
          a += (40 - s.width) / 2;
          if (t === 2 && (this.type === "china_c24_resolution1" || this.type === "china_c24_resolution2")) {
            a -= 40;
          }
        } else {
          a += (20 - s.width) / 2;
        }
      }
    }
    return a;
  }
  getSpriteYOffset(e, t, r) {
    let a = super.getSpriteYOffset(e, t, r);
    if (this.getSpriteTag(e, t, r) === FurnitureBadgeDisplayVisualization.BADGE_SPRITE_TAG) {
      let s = this.getAsset(e === 32 ? this._badgeAssetNameSmallScale : this._badgeAssetNameNormalScale, r);
      if (s != null) {
        a += e === 64 ? (40 - s.height) / 2 : (20 - s.height) / 2;
      }
    }
    return a;
  }
  getLibraryAssetNameForSprite(e, t) {
    return t.tag === FurnitureBadgeDisplayVisualization.BADGE_SPRITE_TAG
      ? `%image.library.url%album1584/${t.assetName.replace("badge_", "")}.png`
      : super.getLibraryAssetNameForSprite(e, t);
  }
};
