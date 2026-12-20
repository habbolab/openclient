var FurniturePartyBeamerVisualization = class FurniturePartyBeamerVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurniturePartyBeamerVisualization");
  }
  static AREA_DIAMETER_SMALL = 15;
  static AREA_DIAMETER_LARGE = 31;
  static ANIM_SPEED_FAST = 2;
  static ANIM_SPEED_SLOW = 1;
  _animPhases = null;
  _animDirections = null;
  _animSpeeds = null;
  _animFactors = null;
  _animOffsets = [];
  updateAnimation(scale) {
    if (this._animSpeeds == null) {
      this.initItems(scale);
    }
    if (this.getSprite(2) != null) {
      this._animOffsets[0] = this.getNewPoint(scale, 0);
    }
    if (this.getSprite(3) != null) {
      this._animOffsets[1] = this.getNewPoint(scale, 1);
    }
    return super.updateAnimation(scale);
  }
  getSpriteXOffset(scale, direction, layerId) {
    return (layerId === 2 || layerId === 3) && this._animOffsets.length === 2
      ? (this._animOffsets[layerId - 2]?.x ?? 0)
      : super.getSpriteXOffset(scale, direction, layerId);
  }
  getSpriteYOffset(scale, direction, layerId) {
    return (layerId === 2 || layerId === 3) && this._animOffsets.length === 2
      ? (this._animOffsets[layerId - 2]?.y ?? 0)
      : super.getSpriteYOffset(scale, direction, layerId);
  }
  getNewPoint(scale, index) {
    let animPhases = this._animPhases;
    let animDirections = this._animDirections;
    let animSpeeds = this._animSpeeds;
    let animFactors = this._animFactors;
    let phase = animPhases[index] ?? 0;
    let direction = animDirections[index] ?? 1;
    let speed = animSpeeds[index] ?? 1;
    let factor = animFactors[index] ?? 0;
    let phaseScale = 1;
    let areaDiameter =
      scale === 32
        ? FurniturePartyBeamerVisualization.AREA_DIAMETER_SMALL
        : FurniturePartyBeamerVisualization.AREA_DIAMETER_LARGE;
    if (scale === 32) {
      phaseScale = 0.5;
    }
    let nextPhase = phase + direction * speed;
    if (Math.abs(nextPhase) >= areaDiameter) {
      if (direction > 0) {
        phase -= nextPhase - areaDiameter;
      } else {
        phase += -areaDiameter - nextPhase;
      }
      direction = -direction;
      animDirections[index] = direction;
    }
    let amplitude = (areaDiameter - Math.abs(phase)) * factor;
    let yOffset = direction * Math.sin(Math.abs(phase / 4)) * amplitude;
    if (direction > 0) {
      yOffset -= amplitude;
    } else {
      yOffset += amplitude;
    }
    phase += direction * speed * phaseScale;
    animPhases[index] = phase;
    if (Math.trunc(yOffset) === 0) {
      animFactors[index] = this.getRandomAmplitudeFactor();
    }
    return new FlashPoint(phase, yOffset);
  }
  initItems(scale) {
    let areaDiameter =
      scale === 32
        ? FurniturePartyBeamerVisualization.AREA_DIAMETER_SMALL
        : FurniturePartyBeamerVisualization.AREA_DIAMETER_LARGE;
    this._animPhases = [Math.random() * areaDiameter * 1.5, Math.random() * areaDiameter * 1.5];
    this._animDirections = [1, -1];
    this._animSpeeds = [
      FurniturePartyBeamerVisualization.ANIM_SPEED_FAST,
      FurniturePartyBeamerVisualization.ANIM_SPEED_SLOW,
    ];
    this._animFactors = [this.getRandomAmplitudeFactor(), this.getRandomAmplitudeFactor()];
  }
  getRandomAmplitudeFactor() {
    return (Math.random() * 30) / 100 + 0.15;
  }
};
