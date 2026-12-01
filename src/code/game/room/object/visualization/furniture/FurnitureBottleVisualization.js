var FurnitureBottleVisualization = class FurnitureBottleVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureBottleVisualization");
  }
  static ANIMATION_ID_OFFSET_SLOW1 = 20;
  static ANIMATION_ID_OFFSET_SLOW2 = 9;
  static ANIMATION_ID_ROLL = -1;
  _animationStateQueue = [];
  _running = false;
  setAnimation(e) {
    if (e === FurnitureBottleVisualization.ANIMATION_ID_ROLL) {
      if (!this._running) {
        this._running = true;
        this._animationStateQueue = [FurnitureBottleVisualization.ANIMATION_ID_ROLL];
      }
      return;
    }
    if (e >= 0 && e <= 7) {
      if (this._running) {
        this._running = false;
        this._animationStateQueue = [
          FurnitureBottleVisualization.ANIMATION_ID_OFFSET_SLOW1,
          FurnitureBottleVisualization.ANIMATION_ID_OFFSET_SLOW2 + e,
          e,
        ];
        return;
      }
      super.setAnimation(e);
    }
  }
  updateAnimation(e) {
    if (super.getLastFramePlayed(0) && this._animationStateQueue.length > 0) {
      super.setAnimation(this._animationStateQueue.shift());
    }
    return super.updateAnimation(e);
  }
};
