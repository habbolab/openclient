var FurnitureCounterClockVisualization = class FurnitureCounterClockVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureCounterClockVisualization");
  }
  static SECONDS_SPRITE_TAG = "seconds_sprite";
  static TEN_SECONDS_SPRITE_TAG = "ten_seconds_sprite";
  static MINUTES_SPRITE_TAG = "minutes_sprite";
  static TEN_MINUTES_SPRITE_TAG = "ten_minutes_sprite";
  get animationId() {
    return 0;
  }
  getFrameNumber(e, t) {
    let spriteTag = this.getSpriteTag(e, this.direction, t);
    let animationId = super.animationId;
    switch (spriteTag) {
      case FurnitureCounterClockVisualization.SECONDS_SPRITE_TAG:
        return (animationId % 60) % 10;
      case FurnitureCounterClockVisualization.TEN_SECONDS_SPRITE_TAG:
        return Math.trunc((animationId % 60) / 10);
      case FurnitureCounterClockVisualization.MINUTES_SPRITE_TAG:
        return Math.trunc(animationId / 60) % 10;
      case FurnitureCounterClockVisualization.TEN_MINUTES_SPRITE_TAG:
        return Math.trunc(Math.trunc(animationId / 60) / 10) % 10;
      default:
        return super.getFrameNumber(e, t);
    }
  }
};
