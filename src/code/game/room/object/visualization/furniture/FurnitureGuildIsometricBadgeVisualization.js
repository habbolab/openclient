var FurnitureGuildIsometricBadgeVisualization = class FurnitureGuildIsometricBadgeVisualization extends IsometricImageFurniVisualization {
  static {
    __name(this, "FurnitureGuildIsometricBadgeVisualization");
  }
  static PRIMARY_COLOUR_SPRITE_TAG = "COLOR1";
  static SECONDARY_COLOUR_SPRITE_TAG = "COLOR2";
  static DEFAULT_COLOR_1 = 15658734;
  static DEFAULT_COLOR_2 = 4934475;
  _color1 = FurnitureGuildIsometricBadgeVisualization.DEFAULT_COLOR_1;
  _color2 = FurnitureGuildIsometricBadgeVisualization.DEFAULT_COLOR_2;
  updateModel(scale) {
    let updated = super.updateModel(scale);
    let model = this.object?.getModel();
    if (model != null) {
      if (!this.hasThumbnailImage) {
        let string = model.getString(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_BADGE_ASSET_NAME);
        if (string != null) {
          this.setThumbnailImages(this.safeGetBitmapAsset(string), this.safeGetBitmapAsset(`${string}_32`));
        }
      }
      let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_COLOR_1);
      this._color1 = Number.isNaN(number) ? FurnitureGuildIsometricBadgeVisualization.DEFAULT_COLOR_1 : number;
      let color2Number = model.getNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_COLOR_2);
      this._color2 = Number.isNaN(color2Number)
        ? FurnitureGuildIsometricBadgeVisualization.DEFAULT_COLOR_2
        : color2Number;
    }
    return updated;
  }
  getSpriteColor(scale, layerId, colorId) {
    switch (this.getSpriteTag(scale, this.direction, layerId)) {
      case FurnitureGuildIsometricBadgeVisualization.PRIMARY_COLOUR_SPRITE_TAG:
        return this._color1;
      case FurnitureGuildIsometricBadgeVisualization.SECONDARY_COLOUR_SPRITE_TAG:
        return this._color2;
      default:
        return super.getSpriteColor(scale, layerId, colorId);
    }
  }
  getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite) {
    if (roomObjectSprite.tag === IsometricImageFurniVisualization.THUMBNAIL_SPRITE_TAG) {
      let string =
        this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_BADGE_ASSET_NAME) ?? "";
      if (string.length > 0) return `%group.badge.url%${string.replace("badge_", "")}`;
    }
    return super.getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite);
  }
  safeGetBitmapAsset(assetName) {
    return (this.assetCollection?.getAsset(assetName) ?? null)?.asset?.content;
  }
};
