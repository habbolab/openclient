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
  getAnimationId(animationStateData) {
    let animationId = this.animationId;
    return animationId !== AnimatedFurnitureVisualization.DEFAULT_ANIMATION_ID &&
      this._animatedVisualizationData?.hasAnimation(this._animationScale, animationId)
      ? animationId
      : AnimatedFurnitureVisualization.DEFAULT_ANIMATION_ID;
  }
  initialize(animatedVisualizationData) {
    return animatedVisualizationData instanceof AnimatedFurnitureVisualizationData
      ? ((this._animatedVisualizationData = animatedVisualizationData), super.initialize(animatedVisualizationData))
      : false;
  }
  updateObject(e, t) {
    if (!super.updateObject(e, t)) return false;
    let object = this.object;
    if (object == null) return false;
    let state = object.getState(0);
    if (state !== this._state) {
      this.setAnimation(state);
      this._state = state;
      this._animationChangeTime = object.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_STATE_UPDATE_TIME) ?? 0;
    }
    return true;
  }
  updateModel(e) {
    if (!super.updateModel(e)) return false;
    let model = this.object?.getModel();
    if (model != null) {
      if (this.usesAnimationResetting()) {
        let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_STATE_UPDATE_TIME);
        if (number > this._animationChangeTime) {
          this._animationChangeTime = number;
          this.setAnimation(this._state);
        }
      }
      let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX);
      if (!Number.isNaN(number) && this._animatedVisualizationData != null) {
        this.setAnimation(this._animatedVisualizationData.getAnimationId(this._animationScale, number));
      }
    }
    return true;
  }
  setAnimation(e) {
    if (this._animatedVisualizationData != null) {
      this.setSubAnimation(this._animationStateData, e, this._state >= 0);
    }
  }
  setSubAnimation(animationStateData, t, r = true) {
    let animationId = animationStateData.animationId;
    if (r && this._animatedVisualizationData != null) {
      if (this.isPlayingTransition(animationStateData, t)) return false;
      let currentState = this.getCurrentState(animationStateData);
      let o = t;
      if (t !== currentState) {
        if (!this._animatedVisualizationData.isImmediateChange(this._animationScale, t, currentState)) {
          o = FurnitureAnimationData.getTransitionFromAnimationId(currentState);
          if (this._animatedVisualizationData.hasAnimation(this._animationScale, o)) {
            animationStateData.animationAfterTransitionId = t;
            t = o;
          } else {
            o = FurnitureAnimationData.getTransitionToAnimationId(t);
            if (this._animatedVisualizationData.hasAnimation(this._animationScale, o)) {
              animationStateData.animationAfterTransitionId = t;
              t = o;
            }
          }
        }
      } else {
        if (FurnitureAnimationData.isTransitionFromAnimation(animationId)) {
          o = FurnitureAnimationData.getTransitionToAnimationId(t);
          if (this._animatedVisualizationData.hasAnimation(this._animationScale, o)) {
            animationStateData.animationAfterTransitionId = t;
            t = o;
          }
        } else {
          if (!FurnitureAnimationData.isTransitionToAnimation(animationId) && this.usesAnimationResetting()) {
            o = FurnitureAnimationData.getTransitionFromAnimationId(currentState);
            if (this._animatedVisualizationData.hasAnimation(this._animationScale, o)) {
              animationStateData.animationAfterTransitionId = t;
              t = o;
            } else {
              o = FurnitureAnimationData.getTransitionToAnimationId(t);
              if (this._animatedVisualizationData.hasAnimation(this._animationScale, o)) {
                animationStateData.animationAfterTransitionId = t;
                t = o;
              }
            }
          }
        }
      }
    }
    return animationId !== t ? ((animationStateData.animationId = t), true) : false;
  }
  getLastFramePlayed(e) {
    return this._animationStateData.getLastFramePlayed(e);
  }
  resetAllAnimationFrames() {
    this._animationStateData.setLayerCount(this._animatedLayerCount);
  }
  updateAnimation(animationScale) {
    if (this._animatedVisualizationData == null) return 0;
    if (animationScale !== this._animationScale) {
      this._animationScale = animationScale;
      this._animatedLayerCount = this._animatedVisualizationData.getLayerCount(animationScale);
      this.resetAllAnimationFrames();
    }
    let t = this.updateAnimations(animationScale);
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
  updateFramesForAnimation(animationStateData, t) {
    if ((animationStateData.animationOver && !this.resetAnimation) || this._animatedVisualizationData == null) return 0;
    let r = animationStateData.frameCounter;
    let animationId = this.getAnimationId(animationStateData);
    if (r === 0) {
      r = this._animatedVisualizationData.getStartFrame(t, animationId, this.direction);
    }
    r += this.frameIncrease;
    animationStateData.frameCounter = r;
    let s = 0;
    animationStateData.animationOver = true;
    let o = 1 << (this._animatedLayerCount - 1);
    for (let i = this._animatedLayerCount - 1; i >= 0; i--) {
      let c = animationStateData.getAnimationPlayed(i);
      if (!c || this.resetAnimation) {
        let f = animationStateData.getLastFramePlayed(i);
        let l = animationStateData.getFrame(i);
        if (l != null && l.isLastFrame && l.remainingFrameRepeats <= this.frameIncrease) {
          f = true;
        }
        let b = this.resetAnimation || l == null;
        if (!b && l != null && l.remainingFrameRepeats >= 0) {
          l.remainingFrameRepeats = l.remainingFrameRepeats - this.frameIncrease;
          b = l.remainingFrameRepeats <= 0;
        }
        if (b) {
          let activeSequence = l?.activeSequence ?? FurnitureAnimationFrame.SEQUENCE_NOT_DEFINED;
          l =
            activeSequence === FurnitureAnimationFrame.SEQUENCE_NOT_DEFINED
              ? this._animatedVisualizationData.getFrame(t, animationId, this.direction, i, r)
              : this._animatedVisualizationData.getFrameFromSequence(
                  t,
                  animationId,
                  this.direction,
                  i,
                  activeSequence,
                  (l?.activeSequenceOffset ?? 0) + (l?.repeats ?? 0),
                  r,
                );
          animationStateData.setFrame(i, l);
          s |= o;
        }
        if (l == null || l.remainingFrameRepeats === FurnitureAnimationFrame.FRAME_REPEAT_FOREVER) {
          f = true;
          c = true;
        } else {
          animationStateData.animationOver = false;
        }
        animationStateData.setLastFramePlayed(i, f);
        animationStateData.setAnimationPlayed(i, c);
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
  isPlayingTransition(animationStateData, t) {
    let animationId = animationStateData.animationId;
    return !!(
      (FurnitureAnimationData.isTransitionFromAnimation(animationId) ||
        FurnitureAnimationData.isTransitionToAnimation(animationId)) &&
      t === animationStateData.animationAfterTransitionId &&
      !animationStateData.animationOver
    );
  }
  getCurrentState(animationStateData) {
    let animationId = animationStateData.animationId;
    return FurnitureAnimationData.isTransitionFromAnimation(animationId) ||
      FurnitureAnimationData.isTransitionToAnimation(animationId)
      ? animationStateData.animationAfterTransitionId
      : animationId;
  }
};
