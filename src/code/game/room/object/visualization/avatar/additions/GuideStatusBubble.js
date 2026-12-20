var GuideStatusBubble = class {
  constructor(id, avatar, status) {
    this.id = id;
    this._avatar = avatar;
    this._status = status;
  }
  static {
    __name(this, "GuideStatusBubble");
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
    let offsetX = -19;
    let offsetY = -120;
    let postureOffset = 64;
    let assetName =
      this._status === AvatarGuideStatus.GUIDE ? "user_guide_bubble_png" : "user_guide_requester_bubble_png";
    if (scale < 48) {
      this._asset = this._avatar.getAvatarRendererAsset(assetName);
      offsetY = -80;
      postureOffset = 32;
    } else {
      this._asset = this._avatar.getAvatarRendererAsset(assetName);
    }
    if (this._avatar.posture === AvatarAction.POSTURE_SIT) {
      offsetY += postureOffset / 2;
    } else {
      if (this._avatar.posture === AvatarAction.POSTURE_LAY) {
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
