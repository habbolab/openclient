var FurnitureVoteMajorityVisualization = class FurnitureVoteMajorityVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureVoteMajorityVisualization");
  }
  static ONES_SPRITE_TAG = "ones_sprite";
  static TENS_SPRITE_TAG = "tens_sprite";
  static HUNDREDS_SPRITE_TAG = "hundreds_sprite";
  static HIDE_RESULTS_STATES = [-1, 1];
  static RESULT_HIDDEN = -1;
  updateObject(e, t) {
    super.updateObject(e, t);
    return true;
  }
  getFrameNumber(e, t) {
    let a = this.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_VOTE_MAJORITY_RESULT) ?? 0;
    switch (this.getSpriteTag(e, this.direction, t)) {
      case FurnitureVoteMajorityVisualization.ONES_SPRITE_TAG:
        return a % 10;
      case FurnitureVoteMajorityVisualization.TENS_SPRITE_TAG:
        return Math.trunc(a / 10) % 10;
      case FurnitureVoteMajorityVisualization.HUNDREDS_SPRITE_TAG:
        return Math.trunc(a / 100) % 10;
      default:
        return super.getFrameNumber(e, t);
    }
  }
  getSpriteAlpha(e, t, r) {
    let s = this.object?.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_VOTE_MAJORITY_RESULT) ?? 0;
    if (
      FurnitureVoteMajorityVisualization.HIDE_RESULTS_STATES.includes(this.object?.getState(0) ?? 0) ||
      s === FurnitureVoteMajorityVisualization.RESULT_HIDDEN
    )
      switch (this.getSpriteTag(e, t, r)) {
        case FurnitureVoteMajorityVisualization.ONES_SPRITE_TAG:
        case FurnitureVoteMajorityVisualization.TENS_SPRITE_TAG:
        case FurnitureVoteMajorityVisualization.HUNDREDS_SPRITE_TAG:
          return 0;
      }
    return super.getSpriteAlpha(e, t, r);
  }
};
