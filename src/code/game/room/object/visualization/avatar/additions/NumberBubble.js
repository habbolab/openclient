var NumberBubble = class {
  constructor(e, number, avatar) {
    this.id = e;
    this._number = number;
    this._avatar = avatar;
  }
  static {
    __name(this, "NumberBubble");
  }
  _asset = null;
  _scale = 64;
  _numberValueFadeDirection = 0;
  _numberValueMoving = false;
  _numberValueMoveCounter = 0;
  get disposed() {
    return this._avatar == null;
  }
  dispose() {
    this._avatar = null;
    this._asset = null;
  }
  update(roomObjectSprite, scale) {
    if (!(roomObjectSprite == null || this._avatar == null)) {
      this._scale = scale;
      if (this._number > 0) {
        let r = -8;
        let a = -105;
        let s = 64;
        if (scale < 48) {
          this._asset = this._avatar.getAvatarRendererAsset(`number_${this._number}_small_png`);
          r = -6;
          a = -52;
          s = 32;
        } else {
          this._asset = this._avatar.getAvatarRendererAsset(`number_${this._number}_png`);
        }
        if (this._avatar.posture === "sit") {
          a += s / 2;
        } else {
          if (this._avatar.posture === "lay") {
            a += s;
          }
        }
        let nativeTexture = this._asset?.nativeTexture ?? null;
        if (nativeTexture != null) {
          roomObjectSprite.visible = true;
          roomObjectSprite.asset = null;
          roomObjectSprite.nativeTexture = nativeTexture;
          roomObjectSprite.offsetX = r;
          roomObjectSprite.offsetY = a;
          roomObjectSprite.relativeDepth = -0.01;
          this._numberValueFadeDirection = 1;
          this._numberValueMoving = true;
          this._numberValueMoveCounter = 0;
          roomObjectSprite.alpha = 0;
        } else {
          roomObjectSprite.visible = false;
        }
        return;
      }
      if (roomObjectSprite.visible) {
        this._numberValueFadeDirection = -1;
      }
    }
  }
  animate(roomObjectSprite) {
    if (roomObjectSprite == null) return false;
    let nativeTexture = this._asset?.nativeTexture ?? null;
    if (nativeTexture != null) {
      roomObjectSprite.asset = null;
      roomObjectSprite.nativeTexture = nativeTexture;
    }
    let r = roomObjectSprite.alpha;
    let a = false;
    if (this._numberValueMoving) {
      this._numberValueMoveCounter++;
      if (this._numberValueMoveCounter < 10) return false;
      if (this._numberValueFadeDirection < 0) roomObjectSprite.offsetY -= this._scale < 48 ? 2 : 4;
      else {
        let s = 4;
        if (this._scale < 48) {
          s = 8;
        }
        if (this._numberValueMoveCounter % s === 0) {
          roomObjectSprite.offsetY -= 1;
          a = true;
        }
      }
    }
    return this._numberValueFadeDirection > 0
      ? (r < 255 && (r += 32),
        r >= 255 && ((r = 255), (this._numberValueFadeDirection = 0)),
        (roomObjectSprite.alpha = r),
        true)
      : this._numberValueFadeDirection < 0
        ? (r >= 0 && (r -= 32),
          r <= 0 &&
            ((this._numberValueFadeDirection = 0),
            (this._numberValueMoving = false),
            (r = 0),
            (roomObjectSprite.visible = false)),
          (roomObjectSprite.alpha = r),
          true)
        : a;
  }
};
