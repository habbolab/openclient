var FurnitureChestVisualization = class FurnitureChestVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureChestVisualization");
  }
  static WIRED_EMBLEM_SPRITE_TAG = "wired_emblem";
  _chestIsWiredEnabled = false;
  updateModel(scale) {
    let changed = super.updateModel(scale);
    let wiredEnabled =
      this.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_CHEST_IS_WIRED_ENABLED) === 1;
    if (wiredEnabled !== this._chestIsWiredEnabled) {
      this._chestIsWiredEnabled = wiredEnabled;
      changed = true;
    }
    return changed;
  }
  getSpriteAlpha(scale, direction, layerId) {
    let spriteTag = this.getSpriteTag(scale, direction, layerId);
    return !this._chestIsWiredEnabled && spriteTag === FurnitureChestVisualization.WIRED_EMBLEM_SPRITE_TAG
      ? 0
      : super.getSpriteAlpha(scale, direction, layerId);
  }
};
