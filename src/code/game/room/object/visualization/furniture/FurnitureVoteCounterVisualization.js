var FurnitureVoteCounterVisualization = class FurnitureVoteCounterVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureVoteCounterVisualization");
  }
  static ONES_SPRITE_TAG = "ones_sprite";
  static TENS_SPRITE_TAG = "tens_sprite";
  static HUNDREDS_SPRITE_TAG = "hundreds_sprite";
  static HIDE_COUNTER_SCORE = -1;
  updateObject(e, t) {
    super.updateObject(e, t);
    return true;
  }
  getFrameNumber(e, t) {
    let number = this.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_VOTE_COUNTER_COUNT) ?? 0;
    switch (this.getSpriteTag(e, this.direction, t)) {
      case FurnitureVoteCounterVisualization.ONES_SPRITE_TAG:
        return number % 10;
      case FurnitureVoteCounterVisualization.TENS_SPRITE_TAG:
        return Math.trunc(number / 10) % 10;
      case FurnitureVoteCounterVisualization.HUNDREDS_SPRITE_TAG:
        return Math.trunc(number / 100) % 10;
      default:
        return super.getFrameNumber(e, t);
    }
  }
  getSpriteAlpha(e, t, r) {
    if (
      (this.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_VOTE_COUNTER_COUNT) ?? 0) ===
      FurnitureVoteCounterVisualization.HIDE_COUNTER_SCORE
    )
      switch (this.getSpriteTag(e, t, r)) {
        case FurnitureVoteCounterVisualization.ONES_SPRITE_TAG:
        case FurnitureVoteCounterVisualization.TENS_SPRITE_TAG:
        case FurnitureVoteCounterVisualization.HUNDREDS_SPRITE_TAG:
          return 0;
      }
    return super.getSpriteAlpha(e, t, r);
  }
};
