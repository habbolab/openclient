var AnimatedFurnitureVisualization = class AnimatedFurnitureVisualization extends FurnitureVisualization {
  static {
    __name(this, "AnimatedFurnitureVisualization");
  }
  static DEFAULT_ANIMATION_ID = 0;
  _animatedVisualizationData = null;
  _state = -1;
  _animationStateData = new AnimationStateData();
  _animationChangeTime = 0;
  _baseFrameIncrease = 1;
  _animationScale = 0;
  _animatedLayerCount = 0;
  resetAnimation = false;
  get animatedLayerCount() {
    return this._animatedLayerCount;
  }
  get frameIncrease() {
    return this._baseFrameIncrease;
  }
  dispose() {
    super.dispose();
    this._animatedVisualizationData = null;
    this._animationStateData.dispose();
  }
  get animationId() {
    return this._animationStateData.animationId;
  }
  getAnimationId(e) {
    let t = this.animationId;
    return t !== AnimatedFurnitureVisualization.DEFAULT_ANIMATION_ID &&
      this._animatedVisualizationData?.hasAnimation(this._animationScale, t)
      ? t
      : AnimatedFurnitureVisualization.DEFAULT_ANIMATION_ID;
  }
  initialize(e) {
    return e instanceof AnimatedFurnitureVisualizationData
      ? ((this._animatedVisualizationData = e), super.initialize(e))
      : false;
  }
  updateObject(e, t) {
    if (!super.updateObject(e, t)) return false;
    let r = this.object;
    if (r == null) return false;
    let a = r.getState(0);
    if (a !== this._state) {
      this.setAnimation(a);
      this._state = a;
      this._animationChangeTime = r.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_STATE_UPDATE_TIME) ?? 0;
    }
    return true;
  }
  updateModel(e) {
    if (!super.updateModel(e)) return false;
    let t = this.object?.getModel();
    if (t != null) {
      if (this.usesAnimationResetting()) {
        let a = t.getNumber(RoomObjectVariableEnum.FURNITURE_STATE_UPDATE_TIME);
        if (a > this._animationChangeTime) {
          this._animationChangeTime = a;
          this.setAnimation(this._state);
        }
      }
      let r = t.getNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX);
      if (!Number.isNaN(r) && this._animatedVisualizationData != null) {
        this.setAnimation(this._animatedVisualizationData.getAnimationId(this._animationScale, r));
      }
    }
    return true;
  }
  setAnimation(e) {
    if (this._animatedVisualizationData != null) {
      this.setSubAnimation(this._animationStateData, e, this._state >= 0);
    }
  }
  setSubAnimation(e, t, r = true) {
    let a = e.animationId;
    if (r && this._animatedVisualizationData != null) {
      if (this.isPlayingTransition(e, t)) return false;
      let s = this.getCurrentState(e);
      let o = t;
      if (t !== s) {
        if (!this._animatedVisualizationData.isImmediateChange(this._animationScale, t, s)) {
          o = FurnitureAnimationData.getTransitionFromAnimationId(s);
          if (this._animatedVisualizationData.hasAnimation(this._animationScale, o)) {
            e.animationAfterTransitionId = t;
            t = o;
          } else {
            o = FurnitureAnimationData.getTransitionToAnimationId(t);
            if (this._animatedVisualizationData.hasAnimation(this._animationScale, o)) {
              e.animationAfterTransitionId = t;
              t = o;
            }
          }
        }
      } else {
        if (FurnitureAnimationData.isTransitionFromAnimation(a)) {
          o = FurnitureAnimationData.getTransitionToAnimationId(t);
          if (this._animatedVisualizationData.hasAnimation(this._animationScale, o)) {
            e.animationAfterTransitionId = t;
            t = o;
          }
        } else {
          if (!FurnitureAnimationData.isTransitionToAnimation(a) && this.usesAnimationResetting()) {
            o = FurnitureAnimationData.getTransitionFromAnimationId(s);
            if (this._animatedVisualizationData.hasAnimation(this._animationScale, o)) {
              e.animationAfterTransitionId = t;
              t = o;
            } else {
              o = FurnitureAnimationData.getTransitionToAnimationId(t);
              if (this._animatedVisualizationData.hasAnimation(this._animationScale, o)) {
                e.animationAfterTransitionId = t;
                t = o;
              }
            }
          }
        }
      }
    }
    return a !== t ? ((e.animationId = t), true) : false;
  }
  getLastFramePlayed(e) {
    return this._animationStateData.getLastFramePlayed(e);
  }
  resetAllAnimationFrames() {
    this._animationStateData.setLayerCount(this._animatedLayerCount);
  }
  updateAnimation(e) {
    if (this._animatedVisualizationData == null) return 0;
    if (e !== this._animationScale) {
      this._animationScale = e;
      this._animatedLayerCount = this._animatedVisualizationData.getLayerCount(e);
      this.resetAllAnimationFrames();
    }
    let t = this.updateAnimations(e);
    this.resetAnimation = false;
    return t;
  }
  updateAnimations(e) {
    let t = 0;
    if (!this._animationStateData.animationOver || this.resetAnimation) {
      t = this.updateFramesForAnimation(this._animationStateData, e);
      if (
        this._animationStateData.animationOver &&
        (FurnitureAnimationData.isTransitionFromAnimation(this._animationStateData.animationId) ||
          FurnitureAnimationData.isTransitionToAnimation(this._animationStateData.animationId))
      ) {
        this.setAnimation(this._animationStateData.animationAfterTransitionId);
        this._animationStateData.animationOver = false;
      }
    }
    return t;
  }
  updateFramesForAnimation(e, t) {
    if ((e.animationOver && !this.resetAnimation) || this._animatedVisualizationData == null) return 0;
    let r = e.frameCounter;
    let a = this.getAnimationId(e);
    if (r === 0) {
      r = this._animatedVisualizationData.getStartFrame(t, a, this.direction);
    }
    r += this.frameIncrease;
    e.frameCounter = r;
    let s = 0;
    e.animationOver = true;
    let o = 1 << (this._animatedLayerCount - 1);
    for (let d = this._animatedLayerCount - 1; d >= 0; d--) {
      let c = e.getAnimationPlayed(d);
      if (!c || this.resetAnimation) {
        let f = e.getLastFramePlayed(d);
        let l = e.getFrame(d);
        if (l != null && l.isLastFrame && l.remainingFrameRepeats <= this.frameIncrease) {
          f = true;
        }
        let b = this.resetAnimation || l == null;
        if (!b && l != null && l.remainingFrameRepeats >= 0) {
          l.remainingFrameRepeats = l.remainingFrameRepeats - this.frameIncrease;
          b = l.remainingFrameRepeats <= 0;
        }
        if (b) {
          let _ = l?.activeSequence ?? FurnitureAnimationFrame.SEQUENCE_NOT_DEFINED;
          l =
            _ === FurnitureAnimationFrame.SEQUENCE_NOT_DEFINED
              ? this._animatedVisualizationData.getFrame(t, a, this.direction, d, r)
              : this._animatedVisualizationData.getFrameFromSequence(
                  t,
                  a,
                  this.direction,
                  d,
                  _,
                  (l?.activeSequenceOffset ?? 0) + (l?.repeats ?? 0),
                  r,
                );
          e.setFrame(d, l);
          s |= o;
        }
        if (l == null || l.remainingFrameRepeats === FurnitureAnimationFrame.FRAME_REPEAT_FOREVER) {
          f = true;
          c = true;
        } else {
          e.animationOver = false;
        }
        e.setLastFramePlayed(d, f);
        e.setAnimationPlayed(d, c);
      }
      o >>= 1;
    }
    return s;
  }
  getFrameNumber(e, t) {
    return this._animationStateData.getFrame(t)?.id ?? super.getFrameNumber(e, t);
  }
  getSpriteXOffset(e, t, r) {
    return super.getSpriteXOffset(e, t, r) + (this._animationStateData.getFrame(r)?.x ?? 0);
  }
  getSpriteYOffset(e, t, r) {
    return super.getSpriteYOffset(e, t, r) + (this._animationStateData.getFrame(r)?.y ?? 0);
  }
  usesAnimationResetting() {
    return false;
  }
  isPlayingTransition(e, t) {
    let r = e.animationId;
    return !!(
      (FurnitureAnimationData.isTransitionFromAnimation(r) || FurnitureAnimationData.isTransitionToAnimation(r)) &&
      t === e.animationAfterTransitionId &&
      !e.animationOver
    );
  }
  getCurrentState(e) {
    let t = e.animationId;
    return FurnitureAnimationData.isTransitionFromAnimation(t) || FurnitureAnimationData.isTransitionToAnimation(t)
      ? e.animationAfterTransitionId
      : t;
  }
};
