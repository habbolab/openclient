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
  static allocate(
    id,
    x,
    y,
    repeats,
    frameRepeats,
    isLastFrame,
    activeSequence = FurnitureAnimationFrame.SEQUENCE_NOT_DEFINED,
    activeSequenceOffset = 0,
  ) {
    let frame =
      FurnitureAnimationFrame.POOL.length > 0 ? FurnitureAnimationFrame.POOL.pop() : new FurnitureAnimationFrame();
    frame._recycled = false;
    frame._id = id;
    frame._x = x;
    frame._y = y;
    frame._lastFrame = isLastFrame;
    frame._repeats = repeats < 1 ? 1 : repeats;
    frame._frameRepeats = frameRepeats < 0 ? FurnitureAnimationFrame.FRAME_REPEAT_FOREVER : frameRepeats;
    frame._remainingFrameRepeats = frame._frameRepeats;
    frame._activeSequence = activeSequence >= 0 ? activeSequence : FurnitureAnimationFrame.SEQUENCE_NOT_DEFINED;
    frame._activeSequenceOffset = activeSequence >= 0 ? activeSequenceOffset : 0;
    return frame;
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
