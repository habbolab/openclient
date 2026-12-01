var FloatingIdleZ = class FloatingIdleZ {
  constructor(e, t) {
    this.id = e;
    this._avatar = t;
  }
  static {
    __name(this, "FloatingIdleZ");
  }
  static DELAY_BEFORE_ANIMATION = 2e3;
  static DELAY_PER_FRAME = 2e3;
  static STATE_DELAY = 0;
  static STATE_FRAME_A = 1;
  static STATE_FRAME_B = 2;
  _asset = null;
  _startTime = getTimer();
  _offsetY = 0;
  _scale = 64;
  _state = FloatingIdleZ.STATE_DELAY;
  get disposed() {
    return this._avatar == null;
  }
  dispose() {
    this._avatar = null;
    this._asset = null;
  }
  animate(e) {
    if (e == null || this._avatar == null) return false;
    if (
      this._state === FloatingIdleZ.STATE_DELAY &&
      getTimer() - this._startTime >= FloatingIdleZ.DELAY_BEFORE_ANIMATION
    ) {
      this._state = FloatingIdleZ.STATE_FRAME_A;
      this._startTime = getTimer();
      this._asset = this._avatar.getAvatarRendererAsset(this.getAssetNameForFrame(1));
    }
    if (this._state === FloatingIdleZ.STATE_FRAME_A && getTimer() - this._startTime >= FloatingIdleZ.DELAY_PER_FRAME) {
      this._state = FloatingIdleZ.STATE_FRAME_B;
      this._startTime = getTimer();
      this._asset = this._avatar.getAvatarRendererAsset(this.getAssetNameForFrame(2));
    }
    if (this._state === FloatingIdleZ.STATE_FRAME_B && getTimer() - this._startTime >= FloatingIdleZ.DELAY_PER_FRAME) {
      this._state = FloatingIdleZ.STATE_FRAME_A;
      this._startTime = getTimer();
      this._asset = this._avatar.getAvatarRendererAsset(this.getAssetNameForFrame(1));
    }
    let t = this._asset?.nativeTexture ?? null;
    if (t != null) {
      e.asset = null;
      e.nativeTexture = t;
      e.alpha = 255;
      e.visible = true;
    } else {
      e.visible = false;
    }
    return false;
  }
  update(e, t) {
    if (e == null || this._avatar == null) return;
    this._scale = t;
    this._asset = this._avatar.getAvatarRendererAsset(
      this.getAssetNameForFrame(this._state === FloatingIdleZ.STATE_FRAME_A ? 1 : 2),
    );
    let r = 0;
    let a = 64;
    if (t < 48) {
      r = this.isFacingRight() ? 10 : -16;
      this._offsetY = -38;
      a = 32;
    } else {
      r = this.isFacingRight() ? 22 : -30;
      this._offsetY = -70;
    }
    if (this._avatar.posture === "sit") {
      this._offsetY += a / 2;
    } else {
      if (this._avatar.posture === "lay") {
        this._offsetY += a - 0.3 * a;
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
  }
  isFacingRight() {
    return this._avatar == null
      ? false
      : this._avatar.angle === 135 ||
          this._avatar.angle === 180 ||
          this._avatar.angle === 225 ||
          this._avatar.angle === 270;
  }
  getAssetNameForFrame(e) {
    return `user_idle_${this.isFacingRight() ? "right" : "left"}_${e}${this._scale < 48 ? "_small" : ""}_png`;
  }
};
