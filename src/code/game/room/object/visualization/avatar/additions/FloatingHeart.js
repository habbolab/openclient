var FloatingHeart = class FloatingHeart extends ExpressionAddition {
  static {
    __name(this, "FloatingHeart");
  }
  static DELAY_BEFORE_ANIMATION = 300;
  static STATE_DELAY = 0;
  static STATE_FADE_IN = 1;
  static STATE_FLOAT = 2;
  static STATE_COMPLETE = 3;
  _asset = null;
  _startTime = getTimer();
  _delta = 0;
  _offsetY = 0;
  _scale = 64;
  _state = FloatingHeart.STATE_DELAY;
  constructor(e, t, r) {
    super(e, t, r);
  }
  dispose() {
    super.dispose();
    this._asset = null;
  }
  animate(e) {
    if (e == null) return false;
    let t = this._asset?.nativeTexture ?? null;
    if (t != null) {
      e.asset = null;
      e.nativeTexture = t;
    }
    if (this._state === FloatingHeart.STATE_DELAY)
      return getTimer() - this._startTime < FloatingHeart.DELAY_BEFORE_ANIMATION
        ? false
        : ((this._state = FloatingHeart.STATE_FADE_IN), (e.alpha = 0), (e.visible = true), (this._delta = 0), true);
    if (this._state === FloatingHeart.STATE_FADE_IN) {
      this._delta += 0.1;
      e.offsetY = this._offsetY;
      e.alpha = Math.pow(this._delta, 0.9) * 255;
      if (this._delta >= 1) {
        this._delta = 0;
        e.alpha = 255;
        this._state = FloatingHeart.STATE_FLOAT;
      }
      return true;
    }
    if (this._state === FloatingHeart.STATE_FLOAT) {
      let r = Math.pow(this._delta, 0.9);
      this._delta += 0.05;
      let a = this._scale < 48 ? -30 : -40;
      e.offsetY = this._offsetY + (this._delta < 1 ? r : 1) * a;
      e.alpha = (1 - r) * 255;
      if (e.alpha <= 0) {
        e.visible = false;
        this._state = FloatingHeart.STATE_COMPLETE;
      }
      return true;
    }
    return false;
  }
  update(e, t) {
    if (e == null || this.avatar == null) return;
    this._scale = t;
    let r = 0;
    let a = 64;
    if (t < 48) {
      this._asset = this.avatar.getAvatarRendererAsset("user_blowkiss_small_png");
      if (this.avatar.angle === 90 || this.avatar.angle === 270) {
        r = 0;
      } else {
        if (this.avatar.angle === 135 || this.avatar.angle === 180 || this.avatar.angle === 225) {
          r = 6;
        } else {
          r = -6;
        }
      }
      this._offsetY = -38;
      a = 32;
    } else {
      this._asset = this.avatar.getAvatarRendererAsset("user_blowkiss_png");
      if (this.avatar.angle === 90 || this.avatar.angle === 270) {
        r = -3;
      } else {
        if (this.avatar.angle === 135 || this.avatar.angle === 180 || this.avatar.angle === 225) {
          r = 22;
        } else {
          r = -30;
        }
      }
      this._offsetY = -70;
    }
    if (this.avatar.posture === "sit") {
      this._offsetY += a / 2;
    } else {
      if (this.avatar.posture === "lay") {
        this._offsetY += a;
      }
    }
    let s = this._asset?.nativeTexture ?? null;
    if (s == null) {
      e.visible = false;
      return;
    }
    e.asset = null;
    e.nativeTexture = s;
    e.offsetX = r;
    e.offsetY = this._offsetY;
    e.relativeDepth = -0.02;
    e.alpha = 0;
    let o = this._delta;
    this.animate(e);
    this._delta = o;
  }
};
