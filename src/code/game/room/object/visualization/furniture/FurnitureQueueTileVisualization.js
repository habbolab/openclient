var FurnitureQueueTileVisualization = class FurnitureQueueTileVisualization extends FurnitureResettingAnimatedVisualization {
  static {
    __name(this, "FurnitureQueueTileVisualization");
  }
  static ANIMATION_ID_ROLL = 3;
  static ANIMATION_ID_ROLL_ONCE = 2;
  static ANIMATION_ID_NORMAL = 1;
  static ANIMATION_DURATION = 15;
  _animationStateQueue = [];
  _animationCounter = 0;
  setAnimation(animationId) {
    if (animationId === FurnitureQueueTileVisualization.ANIMATION_ID_ROLL_ONCE) {
      this._animationStateQueue = [FurnitureQueueTileVisualization.ANIMATION_ID_NORMAL];
      this._animationCounter = FurnitureQueueTileVisualization.ANIMATION_DURATION;
    }
    super.setAnimation(animationId);
  }
  updateAnimation(scale) {
    if (this._animationCounter > 0) {
      this._animationCounter--;
    }
    if (this._animationCounter === 0 && this._animationStateQueue.length > 0) {
      super.setAnimation(this._animationStateQueue.shift());
    }
    return super.updateAnimation(scale);
  }
};
