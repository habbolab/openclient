var AnimationFrameDirectionalData = class extends AnimationFrameData {
  constructor(id, x, y, randomX, randomY, directionalOffsets, repeats) {
    super(id, x, y, randomX, randomY, repeats);
    this._directionalOffsets = directionalOffsets;
  }
  static {
    __name(this, "AnimationFrameDirectionalData");
  }
  hasDirectionalOffsets() {
    return this._directionalOffsets != null;
  }
  getX(direction) {
    return this._directionalOffsets?.getOffsetX(direction, super.getX(direction)) ?? super.getX(direction);
  }
  getY(direction) {
    return this._directionalOffsets?.getOffsetY(direction, super.getY(direction)) ?? super.getY(direction);
  }
};
