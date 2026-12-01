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
  updateModel(e) {
    let t = super.updateModel(e);
    let r = this.object?.getModel();
    if (r != null) {
      if (!this.hasThumbnailImage) {
        let o = r.getString(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_BADGE_ASSET_NAME);
        if (o != null) {
          this.setThumbnailImages(this.safeGetBitmapAsset(o), this.safeGetBitmapAsset(`${o}_32`));
        }
      }
      let a = r.getNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_COLOR_1);
      this._color1 = Number.isNaN(a) ? FurnitureGuildIsometricBadgeVisualization.DEFAULT_COLOR_1 : a;
      let s = r.getNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_COLOR_2);
      this._color2 = Number.isNaN(s) ? FurnitureGuildIsometricBadgeVisualization.DEFAULT_COLOR_2 : s;
    }
    return t;
  }
  getSpriteColor(e, t, r) {
    switch (this.getSpriteTag(e, this.direction, t)) {
      case FurnitureGuildIsometricBadgeVisualization.PRIMARY_COLOUR_SPRITE_TAG:
        return this._color1;
      case FurnitureGuildIsometricBadgeVisualization.SECONDARY_COLOUR_SPRITE_TAG:
        return this._color2;
      default:
        return super.getSpriteColor(e, t, r);
    }
  }
  getLibraryAssetNameForSprite(e, t) {
    if (t.tag === IsometricImageFurniVisualization.THUMBNAIL_SPRITE_TAG) {
      let r =
        this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_BADGE_ASSET_NAME) ?? "";
      if (r.length > 0) return `%group.badge.url%${r.replace("badge_", "")}`;
    }
    return super.getLibraryAssetNameForSprite(e, t);
  }
  safeGetBitmapAsset(e) {
    return (this.assetCollection?.getAsset(e) ?? null)?.asset?.content;
  }
};
