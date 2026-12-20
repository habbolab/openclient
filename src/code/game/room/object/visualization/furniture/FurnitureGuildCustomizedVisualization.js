var FurnitureGuildCustomizedVisualization = class FurnitureGuildCustomizedVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureGuildCustomizedVisualization");
  }
  static PRIMARY_COLOUR_SPRITE_TAG = "COLOR1";
  static SECONDARY_COLOUR_SPRITE_TAG = "COLOR2";
  static DEFAULT_COLOR_1 = 15658734;
  static DEFAULT_COLOR_2 = 4934475;
  static BADGE_SPRITE_TAG = "BADGE";
  _color1 = FurnitureGuildCustomizedVisualization.DEFAULT_COLOR_1;
  _color2 = FurnitureGuildCustomizedVisualization.DEFAULT_COLOR_2;
  _badgeAssetNameNormalScale = "";
  _badgeAssetNameSmallScale = "";
  updateModel(scale) {
    let updated = super.updateModel(scale);
    let model = this.object?.getModel();
    if (model != null) {
      if (this._badgeAssetNameNormalScale.length === 0) {
        let string = model.getString(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_BADGE_ASSET_NAME);
        if (string != null) {
          this._badgeAssetNameNormalScale = string;
          this._badgeAssetNameSmallScale = `${string}_32`;
        }
      }
      let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_COLOR_1);
      this._color1 = Number.isNaN(number) ? FurnitureGuildCustomizedVisualization.DEFAULT_COLOR_1 : number;
      let color2Number = model.getNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_COLOR_2);
      this._color2 = Number.isNaN(color2Number) ? FurnitureGuildCustomizedVisualization.DEFAULT_COLOR_2 : color2Number;
    }
    return updated;
  }
  getSpriteColor(scale, layerId, colorId) {
    switch (this.getSpriteTag(scale, this.direction, layerId)) {
      case FurnitureGuildCustomizedVisualization.PRIMARY_COLOUR_SPRITE_TAG:
        return this._color1;
      case FurnitureGuildCustomizedVisualization.SECONDARY_COLOUR_SPRITE_TAG:
        return this._color2;
      default:
        return super.getSpriteColor(scale, layerId, colorId);
    }
  }
  getSpriteAssetName(scale, layerId) {
    return this.getSpriteTag(scale, this.direction, layerId) === FurnitureGuildCustomizedVisualization.BADGE_SPRITE_TAG
      ? scale === 32
        ? this._badgeAssetNameSmallScale
        : this._badgeAssetNameNormalScale
      : super.getSpriteAssetName(scale, layerId);
  }
  getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite) {
    return roomObjectSprite.tag === FurnitureGuildCustomizedVisualization.BADGE_SPRITE_TAG
      ? `%group.badge.url%${roomObjectSprite.assetName.replace("badge_", "")}`
      : super.getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite);
  }
};
