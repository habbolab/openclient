var NumberBubble = class {
  constructor(id, number, avatar) {
    this.id = id;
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
        let offsetX = -8;
        let offsetY = -105;
        let postureOffset = 64;
        if (scale < 48) {
          this._asset = this._avatar.getAvatarRendererAsset(`number_${this._number}_small_png`);
          offsetX = -6;
          offsetY = -52;
          postureOffset = 32;
        } else {
          this._asset = this._avatar.getAvatarRendererAsset(`number_${this._number}_png`);
        }
        if (this._avatar.posture === "sit") {
          offsetY += postureOffset / 2;
        } else {
          if (this._avatar.posture === "lay") {
            offsetY += postureOffset;
          }
        }
        let nativeTexture = this._asset?.nativeTexture ?? null;
        if (nativeTexture != null) {
          roomObjectSprite.visible = true;
          roomObjectSprite.asset = null;
          roomObjectSprite.nativeTexture = nativeTexture;
          roomObjectSprite.offsetX = offsetX;
          roomObjectSprite.offsetY = offsetY;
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
    let alpha = roomObjectSprite.alpha;
    let moved = false;
    if (this._numberValueMoving) {
      this._numberValueMoveCounter++;
      if (this._numberValueMoveCounter < 10) return false;
      if (this._numberValueFadeDirection < 0) roomObjectSprite.offsetY -= this._scale < 48 ? 2 : 4;
      else {
        let moveInterval = 4;
        if (this._scale < 48) {
          moveInterval = 8;
        }
        if (this._numberValueMoveCounter % moveInterval === 0) {
          roomObjectSprite.offsetY -= 1;
          moved = true;
        }
      }
    }
    return this._numberValueFadeDirection > 0
      ? (alpha < 255 && (alpha += 32),
        alpha >= 255 && ((alpha = 255), (this._numberValueFadeDirection = 0)),
        (roomObjectSprite.alpha = alpha),
        true)
      : this._numberValueFadeDirection < 0
        ? (alpha >= 0 && (alpha -= 32),
          alpha <= 0 &&
            ((this._numberValueFadeDirection = 0),
            (this._numberValueMoving = false),
            (alpha = 0),
            (roomObjectSprite.visible = false)),
          (roomObjectSprite.alpha = alpha),
          true)
        : moved;
  }
};
