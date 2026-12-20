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
  resetAnimationFrames(recycle = true) {
    if (recycle || this._frames == null) {
      this.recycleFrames();
      this._frames = [];
    }
    this._lastFramePlayed = [];
    this._animationPlayed = [];
    this._animationOver = false;
    this._frameCounter = 0;
    for (let i = 0; i < this._layerCount; i++) {
      if (recycle || this._frames.length <= i) this._frames[i] = null;
      else {
        let frame = this._frames[i];
        if (frame != null) {
          frame.recycle();
          this._frames[i] = FurnitureAnimationFrame.allocate(
            frame.id,
            frame.x,
            frame.y,
            frame.repeats,
            0,
            frame.isLastFrame,
          );
        }
      }
      this._lastFramePlayed[i] = false;
      this._animationPlayed[i] = false;
    }
  }
  getFrame(layerId) {
    return layerId >= 0 && layerId < this._layerCount ? (this._frames[layerId] ?? null) : null;
  }
  setFrame(layerId, animationFrame) {
    if (layerId >= 0 && layerId < this._layerCount) {
      (this._frames[layerId] ?? null)?.recycle();
      this._frames[layerId] = animationFrame;
    }
  }
  getAnimationPlayed(layerId) {
    return layerId >= 0 && layerId < this._layerCount ? (this._animationPlayed[layerId] ?? false) : true;
  }
  setAnimationPlayed(layerId, played) {
    if (layerId >= 0 && layerId < this._layerCount) {
      this._animationPlayed[layerId] = played;
    }
  }
  getLastFramePlayed(layerId) {
    return layerId >= 0 && layerId < this._layerCount ? (this._lastFramePlayed[layerId] ?? false) : true;
  }
  setLastFramePlayed(layerId, played) {
    if (layerId >= 0 && layerId < this._layerCount) {
      this._lastFramePlayed[layerId] = played;
    }
  }
  recycleFrames() {
    if (this._frames != null) for (let frame of this._frames) frame?.recycle();
  }
};
