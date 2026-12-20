var FurnitureSoundBlockVisualization = class extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureSoundBlockVisualization");
  }
  _frameIncrease = 1;
  _frameIncreaseRemainder = 0;
  get frameIncrease() {
    return this._frameIncrease;
  }
  updateAnimations(scale) {
    this._frameIncreaseRemainder +=
      this.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SOUNDBLOCK_RELATIVE_ANIMATION_SPEED) ?? 0;
    this._frameIncrease = Math.trunc(this._frameIncreaseRemainder);
    this._frameIncreaseRemainder -= this._frameIncrease;
    return super.updateAnimations(scale);
  }
};
