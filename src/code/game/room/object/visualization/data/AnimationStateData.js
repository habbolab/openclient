var AnimationStateData = class {
  static {
    __name(this, "AnimationStateData");
  }
  _animationId = -1;
  _animationAfterTransitionId = 0;
  _animationOver = false;
  _frameCounter = 0;
  _frames = [];
  _lastFramePlayed = [];
  _animationPlayed = [];
  _layerCount = 0;
  get animationOver() {
    return this._animationOver;
  }
  set animationOver(animationOver) {
    this._animationOver = animationOver;
  }
  get frameCounter() {
    return this._frameCounter;
  }
  set frameCounter(frameCounter) {
    this._frameCounter = frameCounter;
  }
  get animationId() {
    return this._animationId;
  }
  set animationId(animationId) {
    if (animationId !== this._animationId) {
      this._animationId = animationId;
      this.resetAnimationFrames(false);
    }
  }
  get animationAfterTransitionId() {
    return this._animationAfterTransitionId;
  }
  set animationAfterTransitionId(animationAfterTransitionId) {
    this._animationAfterTransitionId = animationAfterTransitionId;
  }
  dispose() {
    this.recycleFrames();
    this._frames = null;
    this._lastFramePlayed = null;
    this._animationPlayed = null;
  }
  setLayerCount(layerCount) {
    this._layerCount = layerCount;
    this.resetAnimationFrames();
  }
  resetAnimationFrames(e = true) {
    if (e || this._frames == null) {
      this.recycleFrames();
      this._frames = [];
    }
    this._lastFramePlayed = [];
    this._animationPlayed = [];
    this._animationOver = false;
    this._frameCounter = 0;
    for (let i = 0; i < this._layerCount; i++) {
      if (e || this._frames.length <= i) this._frames[i] = null;
      else {
        let r = this._frames[i];
        if (r != null) {
          r.recycle();
          this._frames[i] = FurnitureAnimationFrame.allocate(r.id, r.x, r.y, r.repeats, 0, r.isLastFrame);
        }
      }
      this._lastFramePlayed[i] = false;
      this._animationPlayed[i] = false;
    }
  }
  getFrame(e) {
    return e >= 0 && e < this._layerCount ? (this._frames[e] ?? null) : null;
  }
  setFrame(e, animationFrame) {
    if (e >= 0 && e < this._layerCount) {
      (this._frames[e] ?? null)?.recycle();
      this._frames[e] = animationFrame;
    }
  }
  getAnimationPlayed(e) {
    return e >= 0 && e < this._layerCount ? (this._animationPlayed[e] ?? false) : true;
  }
  setAnimationPlayed(e, t) {
    if (e >= 0 && e < this._layerCount) {
      this._animationPlayed[e] = t;
    }
  }
  getLastFramePlayed(e) {
    return e >= 0 && e < this._layerCount ? (this._lastFramePlayed[e] ?? false) : true;
  }
  setLastFramePlayed(e, t) {
    if (e >= 0 && e < this._layerCount) {
      this._lastFramePlayed[e] = t;
    }
  }
  recycleFrames() {
    if (this._frames != null) for (let e of this._frames) e?.recycle();
  }
};
