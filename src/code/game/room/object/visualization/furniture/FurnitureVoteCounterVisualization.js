var FurnitureVoteCounterVisualization = class FurnitureVoteCounterVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureVoteCounterVisualization");
  }
  static ONES_SPRITE_TAG = "ones_sprite";
  static TENS_SPRITE_TAG = "tens_sprite";
  static HUNDREDS_SPRITE_TAG = "hundreds_sprite";
  static HIDE_COUNTER_SCORE = -1;
  updateObject(visualizationScale, geometryDirection) {
    super.updateObject(visualizationScale, geometryDirection);
    return true;
  }
  getFrameNumber(scale, layerId) {
    let number = this.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_VOTE_COUNTER_COUNT) ?? 0;
    switch (this.getSpriteTag(scale, this.direction, layerId)) {
      case FurnitureVoteCounterVisualization.ONES_SPRITE_TAG:
        return number % 10;
      case FurnitureVoteCounterVisualization.TENS_SPRITE_TAG:
        return Math.trunc(number / 10) % 10;
      case FurnitureVoteCounterVisualization.HUNDREDS_SPRITE_TAG:
        return Math.trunc(number / 100) % 10;
      default:
        return super.getFrameNumber(scale, layerId);
    }
  }
  getSpriteAlpha(scale, direction, layerId) {
    if (
      (this.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_VOTE_COUNTER_COUNT) ?? 0) ===
      FurnitureVoteCounterVisualization.HIDE_COUNTER_SCORE
    )
      switch (this.getSpriteTag(scale, direction, layerId)) {
        case FurnitureVoteCounterVisualization.ONES_SPRITE_TAG:
        case FurnitureVoteCounterVisualization.TENS_SPRITE_TAG:
        case FurnitureVoteCounterVisualization.HUNDREDS_SPRITE_TAG:
          return 0;
      }
    return super.getSpriteAlpha(scale, direction, layerId);
  }
};
