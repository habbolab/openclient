var TypingBubble = class {
  constructor(id, avatar) {
    this.id = id;
    this._avatar = avatar;
  }
  static {
    __name(this, "TypingBubble");
  }
  relativeDepth = 0;
  _asset = null;
  get disposed() {
    return this._avatar == null;
  }
  dispose() {
    this._avatar = null;
    this._asset = null;
  }
  animate(roomObjectSprite) {
    let nativeTexture = this._asset?.nativeTexture ?? null;
    if (roomObjectSprite != null && nativeTexture != null) {
      roomObjectSprite.asset = null;
      roomObjectSprite.nativeTexture = nativeTexture;
    }
    return false;
  }
  update(roomObjectSprite, scale) {
    if (roomObjectSprite == null || this._avatar == null) return;
    roomObjectSprite.visible = true;
    roomObjectSprite.relativeDepth = this.relativeDepth;
    roomObjectSprite.alpha = 255;
    let offsetX = 14;
    let offsetY = -83;
    let postureOffset = 64;
    if (scale < 48) {
      this._asset = this._avatar.getAvatarRendererAsset("user_typing_small_png");
      offsetX = 3;
      offsetY = -42;
      postureOffset = 32;
    } else {
      this._asset = this._avatar.getAvatarRendererAsset("user_typing_png");
    }
    if (this._avatar.posture === "sit") {
      offsetY += postureOffset / 2;
    } else {
      if (this._avatar.posture === "lay") {
        offsetY += postureOffset;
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
    roomObjectSprite.offsetY = offsetY;
    roomObjectSprite.relativeDepth = -0.02;
  }
};
