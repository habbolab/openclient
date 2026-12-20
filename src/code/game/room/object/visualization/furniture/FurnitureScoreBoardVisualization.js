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
    let spriteTag = this.getSpriteTag(e, this.direction, t);
    let animationId = super.animationId;
    switch (spriteTag) {
      case FurnitureScoreBoardVisualization.ONES_SPRITE_TAG:
        return animationId % 10;
      case FurnitureScoreBoardVisualization.TENS_SPRITE_TAG:
        return Math.trunc(animationId / 10) % 10;
      case FurnitureScoreBoardVisualization.HUNDREDS_SPRITE_TAG:
        return Math.trunc(animationId / 100) % 10;
      case FurnitureScoreBoardVisualization.THOUSANDS_SPRITE_TAG:
        return Math.trunc(animationId / 1e3) % 10;
      default:
        return super.getFrameNumber(e, t);
    }
  }
};
