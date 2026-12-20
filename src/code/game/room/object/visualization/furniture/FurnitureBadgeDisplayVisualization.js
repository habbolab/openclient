var FurnitureBadgeDisplayVisualization = class FurnitureBadgeDisplayVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureBadgeDisplayVisualization");
  }
  static BADGE_SPRITE_TAG = "BADGE";
  _badgeAssetNameNormalScale = "";
  _badgeAssetNameSmallScale = "";
  _badgeVisibleInState = -1;
  updateModel(scale) {
    let changed = super.updateModel(scale);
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
      changed = true;
    }
    return changed;
  }
  getSpriteAssetName(scale, layerId) {
    return this.getSpriteTag(scale, this.direction, layerId) !== FurnitureBadgeDisplayVisualization.BADGE_SPRITE_TAG ||
      (this._badgeVisibleInState !== -1 && (this.object?.getState(0) ?? 0) !== this._badgeVisibleInState)
      ? super.getSpriteAssetName(scale, layerId)
      : scale === 32
        ? this._badgeAssetNameSmallScale
        : this._badgeAssetNameNormalScale;
  }
  getSpriteXOffset(scale, direction, layerId) {
    let spriteXOffset = super.getSpriteXOffset(scale, direction, layerId);
    if (this.getSpriteTag(scale, direction, layerId) === FurnitureBadgeDisplayVisualization.BADGE_SPRITE_TAG) {
      let asset = this.getAsset(
        scale === 32 ? this._badgeAssetNameSmallScale : this._badgeAssetNameNormalScale,
        layerId,
      );
      if (asset != null) {
        if (scale === 64) {
          spriteXOffset += (40 - asset.width) / 2;
          if (direction === 2 && (this.type === "china_c24_resolution1" || this.type === "china_c24_resolution2")) {
            spriteXOffset -= 40;
          }
        } else {
          spriteXOffset += (20 - asset.width) / 2;
        }
      }
    }
    return spriteXOffset;
  }
  getSpriteYOffset(scale, direction, layerId) {
    let spriteYOffset = super.getSpriteYOffset(scale, direction, layerId);
    if (this.getSpriteTag(scale, direction, layerId) === FurnitureBadgeDisplayVisualization.BADGE_SPRITE_TAG) {
      let asset = this.getAsset(
        scale === 32 ? this._badgeAssetNameSmallScale : this._badgeAssetNameNormalScale,
        layerId,
      );
      if (asset != null) {
        spriteYOffset += scale === 64 ? (40 - asset.height) / 2 : (20 - asset.height) / 2;
      }
    }
    return spriteYOffset;
  }
  getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite) {
    return roomObjectSprite.tag === FurnitureBadgeDisplayVisualization.BADGE_SPRITE_TAG
      ? `%image.library.url%album1584/${roomObjectSprite.assetName.replace("badge_", "")}.png`
      : super.getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite);
  }
};
