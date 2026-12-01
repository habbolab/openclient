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
  updateModel(e) {
    let t = super.updateModel(e);
    let r = this.object?.getModel();
    if (r != null) {
      if (this._badgeAssetNameNormalScale.length === 0) {
        let o = r.getString(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_BADGE_ASSET_NAME);
        if (o != null) {
          this._badgeAssetNameNormalScale = o;
          this._badgeAssetNameSmallScale = `${o}_32`;
        }
      }
      let a = r.getNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_COLOR_1);
      this._color1 = Number.isNaN(a) ? FurnitureGuildCustomizedVisualization.DEFAULT_COLOR_1 : a;
      let s = r.getNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_COLOR_2);
      this._color2 = Number.isNaN(s) ? FurnitureGuildCustomizedVisualization.DEFAULT_COLOR_2 : s;
    }
    return t;
  }
  getSpriteColor(e, t, r) {
    switch (this.getSpriteTag(e, this.direction, t)) {
      case FurnitureGuildCustomizedVisualization.PRIMARY_COLOUR_SPRITE_TAG:
        return this._color1;
      case FurnitureGuildCustomizedVisualization.SECONDARY_COLOUR_SPRITE_TAG:
        return this._color2;
      default:
        return super.getSpriteColor(e, t, r);
    }
  }
  getSpriteAssetName(e, t) {
    return this.getSpriteTag(e, this.direction, t) === FurnitureGuildCustomizedVisualization.BADGE_SPRITE_TAG
      ? e === 32
        ? this._badgeAssetNameSmallScale
        : this._badgeAssetNameNormalScale
      : super.getSpriteAssetName(e, t);
  }
  getLibraryAssetNameForSprite(e, t) {
    return t.tag === FurnitureGuildCustomizedVisualization.BADGE_SPRITE_TAG
      ? `%group.badge.url%${t.assetName.replace("badge_", "")}`
      : super.getLibraryAssetNameForSprite(e, t);
  }
};
