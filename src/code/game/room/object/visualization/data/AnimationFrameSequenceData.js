var AnimationFrameSequenceData = class {
  constructor(loopCount, isRandom) {
    this._loopCount = loopCount;
    this._isRandom = isRandom;
  }
  static {
    __name(this, "AnimationFrameSequenceData");
  }
  _frames = [];
  _frameIndexes = [];
  _frameRepeats = [];
  get isRandom() {
    return this._isRandom;
  }
  get frameCount() {
    return this._frameIndexes.length * this._loopCount;
  }
  dispose() {
    this._frames = [];
  }
  initialize() {
    let e = 1;
    let t = -1;
    for (let i = this._frameIndexes.length - 1; i >= 0; i--) {
      if ((this._frameIndexes[i] ?? -1) === t) {
        e++;
      } else {
        t = this._frameIndexes[i] ?? -1;
        e = 1;
      }
      this._frameRepeats[i] = e;
    }
  }
  addFrame(e, t, r, a, s, directionalOffsetData) {
    let d = null;
    let c = 1;
    if (this._frames.length > 0) {
      d = this._frames[this._frames.length - 1] ?? null;
      if (
        d != null &&
        d.id === e &&
        !d.hasDirectionalOffsets() &&
        d.x === t &&
        d.y === r &&
        d.randomX === a &&
        a === 0 &&
        d.randomY === s &&
        s === 0
      ) {
        c += d.repeats;
        this._frames.pop();
      }
    }
    let f =
      directionalOffsetData == null
        ? new AnimationFrameData(e, t, r, a, s, c)
        : new AnimationFrameDirectionalData(e, t, r, a, s, directionalOffsetData, c);
    this._frames.push(f);
    this._frameIndexes.push(this._frames.length - 1);
    this._frameRepeats.push(1);
  }
  getFrame(e) {
    return this._frames.length === 0 || e < 0 || e >= this.frameCount
      ? null
      : ((e = this._frameIndexes[e % this._frameIndexes.length] ?? -1), this._frames[e] ?? null);
  }
  getFrameIndex(e) {
    return e < 0 || e >= this.frameCount
      ? -1
      : (this._isRandom &&
          ((e = Math.floor(Math.random() * this._frameIndexes.length)), e === this._frameIndexes.length && e--),
        e);
  }
  getRepeats(e) {
    return e < 0 || e >= this.frameCount ? 0 : (this._frameRepeats[e % this._frameRepeats.length] ?? 0);
  }
};
