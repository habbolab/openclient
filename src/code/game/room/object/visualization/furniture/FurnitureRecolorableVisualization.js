var FurnitureRecolorableVisualization = class FurnitureRecolorableVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureRecolorableVisualization");
  }
  static RECOLORABLE_SPRITE_TAG = "recolorable";
  _color = 16777215;
  updateModel(scale) {
    let updated = super.updateModel(scale);
    let number = this.object.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR);
    this._color = Number.isNaN(number) ? 16777215 : number | 0;
    return updated;
  }
  getSpriteColor(scale, layerId, selectedColor) {
    return this.getSpriteTag(scale, this.direction, layerId) ===
      FurnitureRecolorableVisualization.RECOLORABLE_SPRITE_TAG
      ? this._color
      : super.getSpriteColor(scale, layerId, selectedColor);
  }
};
