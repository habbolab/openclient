var FurnitureAnimationFrame = class FurnitureAnimationFrame {
  static {
    __name(this, "AnimationFrame");
  }
  static FRAME_REPEAT_FOREVER = -1;
  static SEQUENCE_NOT_DEFINED = -1;
  static POOL_SIZE_LIMIT = 6e3;
  static POOL = [];
  _id = 0;
  _x = 0;
  _y = 0;
  _repeats = 1;
  _frameRepeats = 1;
  _remainingFrameRepeats = 1;
  _activeSequence = FurnitureAnimationFrame.SEQUENCE_NOT_DEFINED;
  _activeSequenceOffset = 0;
  _lastFrame = false;
  _recycled = false;
  get id() {
    return this._id >= 0 ? this._id : Math.floor(-this._id * Math.random());
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get repeats() {
    return this._repeats;
  }
  get frameRepeats() {
    return this._frameRepeats;
  }
  get isLastFrame() {
    return this._lastFrame;
  }
  get remainingFrameRepeats() {
    return this._frameRepeats < 0 ? FurnitureAnimationFrame.FRAME_REPEAT_FOREVER : this._remainingFrameRepeats;
  }
  set remainingFrameRepeats(remainingFrameRepeats) {
    if (remainingFrameRepeats < 0) {
      remainingFrameRepeats = 0;
    }
    if (this._frameRepeats > 0 && remainingFrameRepeats > this._frameRepeats) {
      remainingFrameRepeats = this._frameRepeats;
    }
    this._remainingFrameRepeats = remainingFrameRepeats;
  }
  get activeSequence() {
    return this._activeSequence;
  }
  get activeSequenceOffset() {
    return this._activeSequenceOffset;
  }
  static allocate(e, t, r, a, s, o, d = FurnitureAnimationFrame.SEQUENCE_NOT_DEFINED, c = 0) {
    let f =
      FurnitureAnimationFrame.POOL.length > 0 ? FurnitureAnimationFrame.POOL.pop() : new FurnitureAnimationFrame();
    f._recycled = false;
    f._id = e;
    f._x = t;
    f._y = r;
    f._lastFrame = o;
    f._repeats = a < 1 ? 1 : a;
    f._frameRepeats = s < 0 ? FurnitureAnimationFrame.FRAME_REPEAT_FOREVER : s;
    f._remainingFrameRepeats = f._frameRepeats;
    f._activeSequence = d >= 0 ? d : FurnitureAnimationFrame.SEQUENCE_NOT_DEFINED;
    f._activeSequenceOffset = d >= 0 ? c : 0;
    return f;
  }
  recycle() {
    if (!this._recycled) {
      this._recycled = true;
      if (FurnitureAnimationFrame.POOL.length < FurnitureAnimationFrame.POOL_SIZE_LIMIT) {
        FurnitureAnimationFrame.POOL.push(this);
      }
    }
  }
};
