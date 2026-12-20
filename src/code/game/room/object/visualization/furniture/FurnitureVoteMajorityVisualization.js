var FurnitureVoteMajorityVisualization = class FurnitureVoteMajorityVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureVoteMajorityVisualization");
  }
  static ONES_SPRITE_TAG = "ones_sprite";
  static TENS_SPRITE_TAG = "tens_sprite";
  static HUNDREDS_SPRITE_TAG = "hundreds_sprite";
  static HIDE_RESULTS_STATES = [-1, 1];
  static RESULT_HIDDEN = -1;
  updateObject(visualizationScale, geometryDirection) {
    super.updateObject(visualizationScale, geometryDirection);
    return true;
  }
  getFrameNumber(scale, layerId) {
    let number = this.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_VOTE_MAJORITY_RESULT) ?? 0;
    switch (this.getSpriteTag(scale, this.direction, layerId)) {
      case FurnitureVoteMajorityVisualization.ONES_SPRITE_TAG:
        return number % 10;
      case FurnitureVoteMajorityVisualization.TENS_SPRITE_TAG:
        return Math.trunc(number / 10) % 10;
      case FurnitureVoteMajorityVisualization.HUNDREDS_SPRITE_TAG:
        return Math.trunc(number / 100) % 10;
      default:
        return super.getFrameNumber(scale, layerId);
    }
  }
  getSpriteAlpha(scale, direction, layerId) {
    let number = this.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_VOTE_MAJORITY_RESULT) ?? 0;
    if (
      FurnitureVoteMajorityVisualization.HIDE_RESULTS_STATES.includes(this.object?.getState(0) ?? 0) ||
      number === FurnitureVoteMajorityVisualization.RESULT_HIDDEN
    )
      switch (this.getSpriteTag(scale, direction, layerId)) {
        case FurnitureVoteMajorityVisualization.ONES_SPRITE_TAG:
        case FurnitureVoteMajorityVisualization.TENS_SPRITE_TAG:
        case FurnitureVoteMajorityVisualization.HUNDREDS_SPRITE_TAG:
          return 0;
      }
    return super.getSpriteAlpha(scale, direction, layerId);
  }
};
