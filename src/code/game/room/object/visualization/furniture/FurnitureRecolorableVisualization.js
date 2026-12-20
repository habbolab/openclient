var FurnitureRecolorableVisualization = class FurnitureRecolorableVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureRecolorableVisualization");
  }
  static RECOLORABLE_SPRITE_TAG = "recolorable";
  _color = 16777215;
  updateModel(e) {
    let t = super.updateModel(e);
    let number = this.object.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR);
    this._color = Number.isNaN(number) ? 16777215 : number | 0;
    return t;
  }
  getSpriteColor(e, t, r) {
    return this.getSpriteTag(e, this.direction, t) === FurnitureRecolorableVisualization.RECOLORABLE_SPRITE_TAG
      ? this._color
      : super.getSpriteColor(e, t, r);
  }
};
