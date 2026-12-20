var FurnitureChestVisualization = class FurnitureChestVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureChestVisualization");
  }
  static WIRED_EMBLEM_SPRITE_TAG = "wired_emblem";
  _chestIsWiredEnabled = false;
  updateModel(e) {
    let t = super.updateModel(e);
    let r = this.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_CHEST_IS_WIRED_ENABLED) === 1;
    if (r !== this._chestIsWiredEnabled) {
      this._chestIsWiredEnabled = r;
      t = true;
    }
    return t;
  }
  getSpriteAlpha(e, t, r) {
    let spriteTag = this.getSpriteTag(e, t, r);
    return !this._chestIsWiredEnabled && spriteTag === FurnitureChestVisualization.WIRED_EMBLEM_SPRITE_TAG
      ? 0
      : super.getSpriteAlpha(e, t, r);
  }
};
