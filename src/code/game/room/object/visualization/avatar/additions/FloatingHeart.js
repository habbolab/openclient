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
  constructor(e, t, avatarVisualization) {
    super(e, t, avatarVisualization);
  }
  dispose() {
    super.dispose();
    this._asset = null;
  }
  animate(roomObjectSprite) {
    if (roomObjectSprite == null) return false;
    let nativeTexture = this._asset?.nativeTexture ?? null;
    if (nativeTexture != null) {
      roomObjectSprite.asset = null;
      roomObjectSprite.nativeTexture = nativeTexture;
    }
    if (this._state === FloatingHeart.STATE_DELAY)
      return getTimer() - this._startTime < FloatingHeart.DELAY_BEFORE_ANIMATION
        ? false
        : ((this._state = FloatingHeart.STATE_FADE_IN),
          (roomObjectSprite.alpha = 0),
          (roomObjectSprite.visible = true),
          (this._delta = 0),
          true);
    if (this._state === FloatingHeart.STATE_FADE_IN) {
      this._delta += 0.1;
      roomObjectSprite.offsetY = this._offsetY;
      roomObjectSprite.alpha = Math.pow(this._delta, 0.9) * 255;
      if (this._delta >= 1) {
        this._delta = 0;
        roomObjectSprite.alpha = 255;
        this._state = FloatingHeart.STATE_FLOAT;
      }
      return true;
    }
    if (this._state === FloatingHeart.STATE_FLOAT) {
      let r = Math.pow(this._delta, 0.9);
      this._delta += 0.05;
      let a = this._scale < 48 ? -30 : -40;
      roomObjectSprite.offsetY = this._offsetY + (this._delta < 1 ? r : 1) * a;
      roomObjectSprite.alpha = (1 - r) * 255;
      if (roomObjectSprite.alpha <= 0) {
        roomObjectSprite.visible = false;
        this._state = FloatingHeart.STATE_COMPLETE;
      }
      return true;
    }
    return false;
  }
  update(roomObjectSprite, scale) {
    if (roomObjectSprite == null || this.avatar == null) return;
    this._scale = scale;
    let r = 0;
    let a = 64;
    if (scale < 48) {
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
    let nativeTexture = this._asset?.nativeTexture ?? null;
    if (nativeTexture == null) {
      roomObjectSprite.visible = false;
      return;
    }
    roomObjectSprite.asset = null;
    roomObjectSprite.nativeTexture = nativeTexture;
    roomObjectSprite.offsetX = r;
    roomObjectSprite.offsetY = this._offsetY;
    roomObjectSprite.relativeDepth = -0.02;
    roomObjectSprite.alpha = 0;
    let delta = this._delta;
    this.animate(roomObjectSprite);
    this._delta = delta;
  }
};
