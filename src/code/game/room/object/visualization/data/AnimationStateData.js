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
  set animationOver(e) {
    this._animationOver = e;
  }
  get frameCounter() {
    return this._frameCounter;
  }
  set frameCounter(e) {
    this._frameCounter = e;
  }
  get animationId() {
    return this._animationId;
  }
  set animationId(e) {
    if (e !== this._animationId) {
      this._animationId = e;
      this.resetAnimationFrames(false);
    }
  }
  get animationAfterTransitionId() {
    return this._animationAfterTransitionId;
  }
  set animationAfterTransitionId(e) {
    this._animationAfterTransitionId = e;
  }
  dispose() {
    this.recycleFrames();
    this._frames = null;
    this._lastFramePlayed = null;
    this._animationPlayed = null;
  }
  setLayerCount(e) {
    this._layerCount = e;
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
    for (let t = 0; t < this._layerCount; t++) {
      if (e || this._frames.length <= t) this._frames[t] = null;
      else {
        let r = this._frames[t];
        if (r != null) {
          r.recycle();
          this._frames[t] = FurnitureAnimationFrame.allocate(r.id, r.x, r.y, r.repeats, 0, r.isLastFrame);
        }
      }
      this._lastFramePlayed[t] = false;
      this._animationPlayed[t] = false;
    }
  }
  getFrame(e) {
    return e >= 0 && e < this._layerCount ? (this._frames[e] ?? null) : null;
  }
  setFrame(e, t) {
    if (e >= 0 && e < this._layerCount) {
      (this._frames[e] ?? null)?.recycle();
      this._frames[e] = t;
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
