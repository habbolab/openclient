var FloatingIdleZ = class FloatingIdleZ {
  constructor(id, avatar) {
    this.id = id;
    this._avatar = avatar;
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
  animate(roomObjectSprite) {
    if (roomObjectSprite == null || this._avatar == null) return false;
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
    let nativeTexture = this._asset?.nativeTexture ?? null;
    if (nativeTexture != null) {
      roomObjectSprite.asset = null;
      roomObjectSprite.nativeTexture = nativeTexture;
      roomObjectSprite.alpha = 255;
      roomObjectSprite.visible = true;
    } else {
      roomObjectSprite.visible = false;
    }
    return false;
  }
  update(roomObjectSprite, scale) {
    if (roomObjectSprite == null || this._avatar == null) return;
    this._scale = scale;
    this._asset = this._avatar.getAvatarRendererAsset(
      this.getAssetNameForFrame(this._state === FloatingIdleZ.STATE_FRAME_A ? 1 : 2),
    );
    let offsetX = 0;
    let postureOffset = 64;
    if (scale < 48) {
      offsetX = this.isFacingRight() ? 10 : -16;
      this._offsetY = -38;
      postureOffset = 32;
    } else {
      offsetX = this.isFacingRight() ? 22 : -30;
      this._offsetY = -70;
    }
    if (this._avatar.posture === "sit") {
      this._offsetY += postureOffset / 2;
    } else {
      if (this._avatar.posture === "lay") {
        this._offsetY += postureOffset - 0.3 * postureOffset;
      }
    }
    let nativeTexture = this._asset?.nativeTexture ?? null;
    if (nativeTexture == null) {
      roomObjectSprite.visible = false;
      return;
    }
    roomObjectSprite.asset = null;
    roomObjectSprite.nativeTexture = nativeTexture;
    roomObjectSprite.offsetX = offsetX;
    roomObjectSprite.offsetY = this._offsetY;
    roomObjectSprite.relativeDepth = -0.02;
    roomObjectSprite.alpha = 0;
  }
  isFacingRight() {
    return this._avatar == null
      ? false
      : this._avatar.angle === 135 ||
          this._avatar.angle === 180 ||
          this._avatar.angle === 225 ||
          this._avatar.angle === 270;
  }
  getAssetNameForFrame(frame) {
    return `user_idle_${this.isFacingRight() ? "right" : "left"}_${frame}${this._scale < 48 ? "_small" : ""}_png`;
  }
};
