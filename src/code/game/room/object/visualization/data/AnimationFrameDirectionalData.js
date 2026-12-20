var AnimationFrameDirectionalData = class extends AnimationFrameData {
  constructor(t, r, a, s, o, directionalOffsets, c) {
    super(t, r, a, s, o, c);
    this._directionalOffsets = directionalOffsets;
  }
  static {
    __name(this, "AnimationFrameDirectionalData");
  }
  hasDirectionalOffsets() {
    return this._directionalOffsets != null;
  }
  getX(t) {
    return this._directionalOffsets?.getOffsetX(t, super.getX(t)) ?? super.getX(t);
  }
  getY(t) {
    return this._directionalOffsets?.getOffsetY(t, super.getY(t)) ?? super.getY(t);
  }
};
