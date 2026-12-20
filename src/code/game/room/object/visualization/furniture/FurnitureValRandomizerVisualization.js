var FurnitureValRandomizerVisualization = class FurnitureValRandomizerVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureValRandomizerVisualization");
  }
  static ANIMATION_ID_OFFSET_SLOW1 = 20;
  static ANIMATION_ID_OFFSET_SLOW2 = 10;
  static ANIMATION_ID_START_ROLL = 31;
  static ANIMATION_ID_ROLL = 32;
  static ANIMATION_ID_OFF = 30;
  _animationStateQueue = [];
  _running = false;
  constructor() {
    super();
    super.setAnimation(FurnitureValRandomizerVisualization.ANIMATION_ID_OFF);
  }
  setAnimation(animationId) {
    if (animationId === 0) {
      if (!this._running) {
        this._running = true;
        this._animationStateQueue = [
          FurnitureValRandomizerVisualization.ANIMATION_ID_START_ROLL,
          FurnitureValRandomizerVisualization.ANIMATION_ID_ROLL,
        ];
      }
      return;
    }
    if (animationId > 0 && animationId <= FurnitureValRandomizerVisualization.ANIMATION_ID_OFFSET_SLOW2) {
      if (this._running) {
        this._running = false;
        if (this.direction === 2) {
          this._animationStateQueue = [
            FurnitureValRandomizerVisualization.ANIMATION_ID_OFFSET_SLOW1 + 5 - animationId,
            FurnitureValRandomizerVisualization.ANIMATION_ID_OFFSET_SLOW2 + 5 - animationId,
            FurnitureValRandomizerVisualization.ANIMATION_ID_OFF,
          ];
        } else {
          this._animationStateQueue = [
            FurnitureValRandomizerVisualization.ANIMATION_ID_OFFSET_SLOW1 + animationId,
            FurnitureValRandomizerVisualization.ANIMATION_ID_OFFSET_SLOW2 + animationId,
            FurnitureValRandomizerVisualization.ANIMATION_ID_OFF,
          ];
        }
        return;
      }
      super.setAnimation(FurnitureValRandomizerVisualization.ANIMATION_ID_OFF);
    }
  }
  updateAnimation(scale) {
    if (super.getLastFramePlayed(11) && this._animationStateQueue.length > 0) {
      super.setAnimation(this._animationStateQueue.shift());
    }
    return super.updateAnimation(scale);
  }
};
