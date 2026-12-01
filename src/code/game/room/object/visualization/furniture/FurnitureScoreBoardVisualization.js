var FurnitureScoreBoardVisualization = class FurnitureScoreBoardVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureScoreBoardVisualization");
  }
  static ONES_SPRITE_TAG = "ones_sprite";
  static TENS_SPRITE_TAG = "tens_sprite";
  static HUNDREDS_SPRITE_TAG = "hundreds_sprite";
  static THOUSANDS_SPRITE_TAG = "thousands_sprite";
  get animationId() {
    return 0;
  }
  getFrameNumber(e, t) {
    let r = this.getSpriteTag(e, this.direction, t);
    let a = super.animationId;
    switch (r) {
      case FurnitureScoreBoardVisualization.ONES_SPRITE_TAG:
        return a % 10;
      case FurnitureScoreBoardVisualization.TENS_SPRITE_TAG:
        return Math.trunc(a / 10) % 10;
      case FurnitureScoreBoardVisualization.HUNDREDS_SPRITE_TAG:
        return Math.trunc(a / 100) % 10;
      case FurnitureScoreBoardVisualization.THOUSANDS_SPRITE_TAG:
        return Math.trunc(a / 1e3) % 10;
      default:
        return super.getFrameNumber(e, t);
    }
  }
};
