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
    for (let e of this._frameSequences) e.dispose();
    this._frameSequences = [];
  }
  addFrameSequence(e, t) {
    let animationFrameSequenceData = new AnimationFrameSequenceData(e < 1 ? 1 : e, t);
    this._frameSequences.push(animationFrameSequenceData);
    return animationFrameSequenceData;
  }
  calculateLength() {
    this._frameCount = 0;
    for (let e of this._frameSequences) this._frameCount += e.frameCount;
  }
  getFrame(e, t) {
    if (this.frameCount < 1) return null;
    t = Math.trunc(t / this._frameRepeat);
    let r = false;
    let a = 0;
    if (!this._isRandom) {
      let o = Math.trunc(t / this.frameCount);
      t %= this.frameCount;
      if ((this._loopCount > 0 && o >= this._loopCount) || (this._loopCount <= 0 && this.frameCount === 1)) {
        t = this.frameCount - 1;
        r = true;
      }
      let d = 0;
      for (a = 0; a < this._frameSequences.length; a++) {
        let c = this._frameSequences[a];
        if (c != null) {
          if (t < d + c.frameCount) return this.getFrameFromSpecificSequence(e, c, a, t - d, r);
          d += c.frameCount;
        }
      }
      return null;
    }
    a = Math.floor(this._frameSequences.length * Math.random());
    let s = this._frameSequences[a] ?? null;
    return s == null || s.frameCount < 1 ? null : this.getFrameFromSpecificSequence(e, s, a, 0, false);
  }
  getFrameFromSequence(e, t, r, a) {
    if (t < 0 || t >= this._frameSequences.length) return null;
    let s = this._frameSequences[t] ?? null;
    return s == null
      ? null
      : r >= s.frameCount
        ? this.getFrame(e, a)
        : this.getFrameFromSpecificSequence(e, s, t, r, false);
  }
  getFrameFromSpecificSequence(e, t, r, a, s) {
    if (t == null) return null;
    let frameIndex = t.getFrameIndex(a);
    let frame = t.getFrame(frameIndex);
    if (frame == null) return null;
    let c = frame.getX(e);
    let f = frame.getY(e);
    if (frame.randomX !== 0) {
      c += Math.trunc(frame.randomX * Math.random());
    }
    if (frame.randomY !== 0) {
      f += Math.trunc(frame.randomY * Math.random());
    }
    let l = frame.repeats;
    if (l > 1) {
      l = t.getRepeats(frameIndex);
    }
    let b = this._frameRepeat * l;
    if (s) {
      b = FurnitureAnimationFrame.FRAME_REPEAT_FOREVER;
    }
    let _ = false;
    if (!this._isRandom && !t.isRandom && r === this._frameSequences.length - 1 && a === t.frameCount - 1) {
      _ = true;
    }
    return FurnitureAnimationFrame.allocate(frame.id, c, f, l, b, _, r, a);
  }
};
