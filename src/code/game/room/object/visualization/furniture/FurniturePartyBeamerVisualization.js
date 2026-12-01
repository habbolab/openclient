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
  updateAnimation(e) {
    if (this._animSpeeds == null) {
      this.initItems(e);
    }
    if (this.getSprite(2) != null) {
      this._animOffsets[0] = this.getNewPoint(e, 0);
    }
    if (this.getSprite(3) != null) {
      this._animOffsets[1] = this.getNewPoint(e, 1);
    }
    return super.updateAnimation(e);
  }
  getSpriteXOffset(e, t, r) {
    return (r === 2 || r === 3) && this._animOffsets.length === 2
      ? (this._animOffsets[r - 2]?.x ?? 0)
      : super.getSpriteXOffset(e, t, r);
  }
  getSpriteYOffset(e, t, r) {
    return (r === 2 || r === 3) && this._animOffsets.length === 2
      ? (this._animOffsets[r - 2]?.y ?? 0)
      : super.getSpriteYOffset(e, t, r);
  }
  getNewPoint(e, t) {
    let r = this._animPhases;
    let a = this._animDirections;
    let s = this._animSpeeds;
    let o = this._animFactors;
    let d = r[t] ?? 0;
    let c = a[t] ?? 1;
    let f = s[t] ?? 1;
    let l = o[t] ?? 0;
    let b = 1;
    let _ =
      e === 32
        ? FurniturePartyBeamerVisualization.AREA_DIAMETER_SMALL
        : FurniturePartyBeamerVisualization.AREA_DIAMETER_LARGE;
    if (e === 32) {
      b = 0.5;
    }
    let u = d + c * f;
    if (Math.abs(u) >= _) {
      if (c > 0) {
        d -= u - _;
      } else {
        d += -_ - u;
      }
      c = -c;
      a[t] = c;
    }
    let p = (_ - Math.abs(d)) * l;
    let m = c * Math.sin(Math.abs(d / 4)) * p;
    if (c > 0) {
      m -= p;
    } else {
      m += p;
    }
    d += c * f * b;
    r[t] = d;
    if (Math.trunc(m) === 0) {
      o[t] = this.getRandomAmplitudeFactor();
    }
    return new FlashPoint(d, m);
  }
  initItems(e) {
    let t =
      e === 32
        ? FurniturePartyBeamerVisualization.AREA_DIAMETER_SMALL
        : FurniturePartyBeamerVisualization.AREA_DIAMETER_LARGE;
    this._animPhases = [Math.random() * t * 1.5, Math.random() * t * 1.5];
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
