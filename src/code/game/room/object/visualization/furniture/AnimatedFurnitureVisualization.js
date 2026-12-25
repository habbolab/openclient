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
  isExactVisualizationClass() {
    return this.constructor === AnimatedFurnitureVisualization;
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
  updateObject(scale, direction) {
    if (!super.updateObject(scale, direction)) return false;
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
  updateModel(scale) {
    if (!super.updateModel(scale)) return false;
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
  setAnimation(animationId) {
    if (this._animatedVisualizationData != null) {
      this.setSubAnimation(this._animationStateData, animationId, this._state >= 0);
    }
  }
  setSubAnimation(animationStateData, targetAnimationId, useTransitions = true) {
    let animationId = animationStateData.animationId;
    if (useTransitions && this._animatedVisualizationData != null) {
      if (this.isPlayingTransition(animationStateData, targetAnimationId)) return false;
      let currentState = this.getCurrentState(animationStateData);
      let transitionAnimationId = targetAnimationId;
      if (targetAnimationId !== currentState) {
        if (!this._animatedVisualizationData.isImmediateChange(this._animationScale, targetAnimationId, currentState)) {
          transitionAnimationId = FurnitureAnimationData.getTransitionFromAnimationId(currentState);
          if (this._animatedVisualizationData.hasAnimation(this._animationScale, transitionAnimationId)) {
            animationStateData.animationAfterTransitionId = targetAnimationId;
            targetAnimationId = transitionAnimationId;
          } else {
            transitionAnimationId = FurnitureAnimationData.getTransitionToAnimationId(targetAnimationId);
            if (this._animatedVisualizationData.hasAnimation(this._animationScale, transitionAnimationId)) {
              animationStateData.animationAfterTransitionId = targetAnimationId;
              targetAnimationId = transitionAnimationId;
            }
          }
        }
      } else {
        if (FurnitureAnimationData.isTransitionFromAnimation(animationId)) {
          transitionAnimationId = FurnitureAnimationData.getTransitionToAnimationId(targetAnimationId);
          if (this._animatedVisualizationData.hasAnimation(this._animationScale, transitionAnimationId)) {
            animationStateData.animationAfterTransitionId = targetAnimationId;
            targetAnimationId = transitionAnimationId;
          }
        } else {
          if (!FurnitureAnimationData.isTransitionToAnimation(animationId) && this.usesAnimationResetting()) {
            transitionAnimationId = FurnitureAnimationData.getTransitionFromAnimationId(currentState);
            if (this._animatedVisualizationData.hasAnimation(this._animationScale, transitionAnimationId)) {
              animationStateData.animationAfterTransitionId = targetAnimationId;
              targetAnimationId = transitionAnimationId;
            } else {
              transitionAnimationId = FurnitureAnimationData.getTransitionToAnimationId(targetAnimationId);
              if (this._animatedVisualizationData.hasAnimation(this._animationScale, transitionAnimationId)) {
                animationStateData.animationAfterTransitionId = targetAnimationId;
                targetAnimationId = transitionAnimationId;
              }
            }
          }
        }
      }
    }
    return animationId !== targetAnimationId ? ((animationStateData.animationId = targetAnimationId), true) : false;
  }
  getLastFramePlayed(layerIndex) {
    return this._animationStateData.getLastFramePlayed(layerIndex);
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
    let changedLayerMask = this.updateAnimations(animationScale);
    this.resetAnimation = false;
    return changedLayerMask;
  }
  updateAnimations(scale) {
    let changedLayerMask = 0;
    if (!this._animationStateData.animationOver || this.resetAnimation) {
      changedLayerMask = this.updateFramesForAnimation(this._animationStateData, scale);
      if (
        this._animationStateData.animationOver &&
        (FurnitureAnimationData.isTransitionFromAnimation(this._animationStateData.animationId) ||
          FurnitureAnimationData.isTransitionToAnimation(this._animationStateData.animationId))
      ) {
        this.setAnimation(this._animationStateData.animationAfterTransitionId);
        this._animationStateData.animationOver = false;
      }
    }
    return changedLayerMask;
  }
  updateFramesForAnimation(animationStateData, scale) {
    if ((animationStateData.animationOver && !this.resetAnimation) || this._animatedVisualizationData == null) return 0;
    let frameCounter = animationStateData.frameCounter;
    let animationId = this.getAnimationId(animationStateData);
    if (frameCounter === 0) {
      frameCounter = this._animatedVisualizationData.getStartFrame(scale, animationId, this.direction);
    }
    frameCounter += this.frameIncrease;
    animationStateData.frameCounter = frameCounter;
    let changedLayerMask = 0;
    animationStateData.animationOver = true;
    let layerBit = 1 << (this._animatedLayerCount - 1);
    for (let i = this._animatedLayerCount - 1; i >= 0; i--) {
      let animationPlayed = animationStateData.getAnimationPlayed(i);
      if (!animationPlayed || this.resetAnimation) {
        let lastFramePlayed = animationStateData.getLastFramePlayed(i);
        let frame = animationStateData.getFrame(i);
        if (frame != null && frame.isLastFrame && frame.remainingFrameRepeats <= this.frameIncrease) {
          lastFramePlayed = true;
        }
        let frameExpired = this.resetAnimation || frame == null;
        if (!frameExpired && frame != null && frame.remainingFrameRepeats >= 0) {
          frame.remainingFrameRepeats = frame.remainingFrameRepeats - this.frameIncrease;
          frameExpired = frame.remainingFrameRepeats <= 0;
        }
        if (frameExpired) {
          let activeSequence = frame?.activeSequence ?? FurnitureAnimationFrame.SEQUENCE_NOT_DEFINED;
          frame =
            activeSequence === FurnitureAnimationFrame.SEQUENCE_NOT_DEFINED
              ? this._animatedVisualizationData.getFrame(scale, animationId, this.direction, i, frameCounter)
              : this._animatedVisualizationData.getFrameFromSequence(
                  scale,
                  animationId,
                  this.direction,
                  i,
                  activeSequence,
                  (frame?.activeSequenceOffset ?? 0) + (frame?.repeats ?? 0),
                  frameCounter,
                );
          animationStateData.setFrame(i, frame);
          changedLayerMask |= layerBit;
        }
        if (frame == null || frame.remainingFrameRepeats === FurnitureAnimationFrame.FRAME_REPEAT_FOREVER) {
          lastFramePlayed = true;
          animationPlayed = true;
        } else {
          animationStateData.animationOver = false;
        }
        animationStateData.setLastFramePlayed(i, lastFramePlayed);
        animationStateData.setAnimationPlayed(i, animationPlayed);
      }
      layerBit >>= 1;
    }
    return changedLayerMask;
  }
  getFrameNumber(scale, layerId) {
    return this._animationStateData.getFrame(layerId)?.id ?? super.getFrameNumber(scale, layerId);
  }
  getSpriteXOffset(scale, direction, layerId) {
    return super.getSpriteXOffset(scale, direction, layerId) + (this._animationStateData.getFrame(layerId)?.x ?? 0);
  }
  getSpriteYOffset(scale, direction, layerId) {
    return super.getSpriteYOffset(scale, direction, layerId) + (this._animationStateData.getFrame(layerId)?.y ?? 0);
  }
  usesAnimationResetting() {
    return false;
  }
  isPlayingTransition(animationStateData, targetAnimationId) {
    let animationId = animationStateData.animationId;
    return !!(
      (FurnitureAnimationData.isTransitionFromAnimation(animationId) ||
        FurnitureAnimationData.isTransitionToAnimation(animationId)) &&
      targetAnimationId === animationStateData.animationAfterTransitionId &&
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
