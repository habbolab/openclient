var FurnitureHabboWheelVisualization = class FurnitureHabboWheelVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureHabboWheelVisualization");
  }
  static ANIMATION_ID_OFFSET_SLOW1 = 10;
  static ANIMATION_ID_OFFSET_SLOW2 = 20;
  static ANIMATION_ID_START_ROLL = 31;
  static ANIMATION_ID_ROLL = 32;
  _animationStateQueue = [];
  _running = false;
  setAnimation(animationId) {
    if (animationId === -1) {
      if (!this._running) {
        this._running = true;
        this._animationStateQueue = [
          FurnitureHabboWheelVisualization.ANIMATION_ID_START_ROLL,
          FurnitureHabboWheelVisualization.ANIMATION_ID_ROLL,
        ];
      }
      return;
    }
    if (animationId > 0 && animationId <= FurnitureHabboWheelVisualization.ANIMATION_ID_OFFSET_SLOW1) {
      if (this._running) {
        this._running = false;
        this._animationStateQueue = [
          FurnitureHabboWheelVisualization.ANIMATION_ID_OFFSET_SLOW1 + animationId,
          FurnitureHabboWheelVisualization.ANIMATION_ID_OFFSET_SLOW2 + animationId,
          animationId,
        ];
        return;
      }
      super.setAnimation(animationId);
    }
  }
  updateAnimation(animationScale) {
    if (
      super.getLastFramePlayed(1) &&
      super.getLastFramePlayed(2) &&
      super.getLastFramePlayed(3) &&
      this._animationStateQueue.length > 0
    ) {
      super.setAnimation(this._animationStateQueue.shift());
    }
    return super.updateAnimation(animationScale);
  }
};
