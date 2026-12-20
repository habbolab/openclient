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
    let repeatCount = 1;
    let previousIndex = -1;
    for (let i = this._frameIndexes.length - 1; i >= 0; i--) {
      if ((this._frameIndexes[i] ?? -1) === previousIndex) {
        repeatCount++;
      } else {
        previousIndex = this._frameIndexes[i] ?? -1;
        repeatCount = 1;
      }
      this._frameRepeats[i] = repeatCount;
    }
  }
  addFrame(id, x, y, randomX, randomY, directionalOffsetData) {
    let previousFrame = null;
    let repeats = 1;
    if (this._frames.length > 0) {
      previousFrame = this._frames[this._frames.length - 1] ?? null;
      if (
        previousFrame != null &&
        previousFrame.id === id &&
        !previousFrame.hasDirectionalOffsets() &&
        previousFrame.x === x &&
        previousFrame.y === y &&
        previousFrame.randomX === randomX &&
        randomX === 0 &&
        previousFrame.randomY === randomY &&
        randomY === 0
      ) {
        repeats += previousFrame.repeats;
        this._frames.pop();
      }
    }
    let frame =
      directionalOffsetData == null
        ? new AnimationFrameData(id, x, y, randomX, randomY, repeats)
        : new AnimationFrameDirectionalData(id, x, y, randomX, randomY, directionalOffsetData, repeats);
    this._frames.push(frame);
    this._frameIndexes.push(this._frames.length - 1);
    this._frameRepeats.push(1);
  }
  getFrame(frameNumber) {
    return this._frames.length === 0 || frameNumber < 0 || frameNumber >= this.frameCount
      ? null
      : ((frameNumber = this._frameIndexes[frameNumber % this._frameIndexes.length] ?? -1),
        this._frames[frameNumber] ?? null);
  }
  getFrameIndex(frameNumber) {
    return frameNumber < 0 || frameNumber >= this.frameCount
      ? -1
      : (this._isRandom &&
          ((frameNumber = Math.floor(Math.random() * this._frameIndexes.length)),
          frameNumber === this._frameIndexes.length && frameNumber--),
        frameNumber);
  }
  getRepeats(frameNumber) {
    return frameNumber < 0 || frameNumber >= this.frameCount
      ? 0
      : (this._frameRepeats[frameNumber % this._frameRepeats.length] ?? 0);
  }
};
