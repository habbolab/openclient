var FurnitureAnimationLayerData = class {
  constructor(loopCount, frameRepeat, isRandom) {
    this._loopCount = loopCount;
    this._frameRepeat = frameRepeat;
    this._isRandom = isRandom;
  }
  static {
    __name(this, "AnimationLayerData");
  }
  _frameSequences = [];
  _frameCount = -1;
  get frameCount() {
    if (this._frameCount < 0) {
      this.calculateLength();
    }
    return this._frameCount;
  }
  dispose() {
    for (let frameSequence of this._frameSequences) frameSequence.dispose();
    this._frameSequences = [];
  }
  addFrameSequence(loopCount, isRandom) {
    let animationFrameSequenceData = new AnimationFrameSequenceData(loopCount < 1 ? 1 : loopCount, isRandom);
    this._frameSequences.push(animationFrameSequenceData);
    return animationFrameSequenceData;
  }
  calculateLength() {
    this._frameCount = 0;
    for (let frameSequence of this._frameSequences) this._frameCount += frameSequence.frameCount;
  }
  getFrame(direction, frameCounter) {
    if (this.frameCount < 1) return null;
    frameCounter = Math.trunc(frameCounter / this._frameRepeat);
    let isLoopEnd = false;
    let sequenceIndex = 0;
    if (!this._isRandom) {
      let loopIteration = Math.trunc(frameCounter / this.frameCount);
      frameCounter %= this.frameCount;
      if (
        (this._loopCount > 0 && loopIteration >= this._loopCount) ||
        (this._loopCount <= 0 && this.frameCount === 1)
      ) {
        frameCounter = this.frameCount - 1;
        isLoopEnd = true;
      }
      let frameOffset = 0;
      for (sequenceIndex = 0; sequenceIndex < this._frameSequences.length; sequenceIndex++) {
        let frameSequence = this._frameSequences[sequenceIndex];
        if (frameSequence != null) {
          if (frameCounter < frameOffset + frameSequence.frameCount)
            return this.getFrameFromSpecificSequence(
              direction,
              frameSequence,
              sequenceIndex,
              frameCounter - frameOffset,
              isLoopEnd,
            );
          frameOffset += frameSequence.frameCount;
        }
      }
      return null;
    }
    sequenceIndex = Math.floor(this._frameSequences.length * Math.random());
    let randomSequence = this._frameSequences[sequenceIndex] ?? null;
    return randomSequence == null || randomSequence.frameCount < 1
      ? null
      : this.getFrameFromSpecificSequence(direction, randomSequence, sequenceIndex, 0, false);
  }
  getFrameFromSequence(direction, sequenceIndex, sequenceOffset, frameCounter) {
    if (sequenceIndex < 0 || sequenceIndex >= this._frameSequences.length) return null;
    let frameSequence = this._frameSequences[sequenceIndex] ?? null;
    return frameSequence == null
      ? null
      : sequenceOffset >= frameSequence.frameCount
        ? this.getFrame(direction, frameCounter)
        : this.getFrameFromSpecificSequence(direction, frameSequence, sequenceIndex, sequenceOffset, false);
  }
  getFrameFromSpecificSequence(direction, frameSequence, sequenceIndex, sequenceOffset, repeatForever) {
    if (frameSequence == null) return null;
    let frameIndex = frameSequence.getFrameIndex(sequenceOffset);
    let frame = frameSequence.getFrame(frameIndex);
    if (frame == null) return null;
    let offsetX = frame.getX(direction);
    let offsetY = frame.getY(direction);
    if (frame.randomX !== 0) {
      offsetX += Math.trunc(frame.randomX * Math.random());
    }
    if (frame.randomY !== 0) {
      offsetY += Math.trunc(frame.randomY * Math.random());
    }
    let repeats = frame.repeats;
    if (repeats > 1) {
      repeats = frameSequence.getRepeats(frameIndex);
    }
    let frameRepeats = this._frameRepeat * repeats;
    if (repeatForever) {
      frameRepeats = FurnitureAnimationFrame.FRAME_REPEAT_FOREVER;
    }
    let isLastFrame = false;
    if (
      !this._isRandom &&
      !frameSequence.isRandom &&
      sequenceIndex === this._frameSequences.length - 1 &&
      sequenceOffset === frameSequence.frameCount - 1
    ) {
      isLastFrame = true;
    }
    return FurnitureAnimationFrame.allocate(
      frame.id,
      offsetX,
      offsetY,
      repeats,
      frameRepeats,
      isLastFrame,
      sequenceIndex,
      sequenceOffset,
    );
  }
};
