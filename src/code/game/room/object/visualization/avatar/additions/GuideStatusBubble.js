var GuideStatusBubble = class {
  constructor(e, avatar, status) {
    this.id = e;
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
  update(roomObjectSprite, t) {
    if (roomObjectSprite == null || this._avatar == null) return;
    roomObjectSprite.visible = true;
    roomObjectSprite.relativeDepth = this.relativeDepth;
    roomObjectSprite.alpha = 255;
    let r = -19;
    let a = -120;
    let s = 64;
    let o = this._status === AvatarGuideStatus.GUIDE ? "user_guide_bubble_png" : "user_guide_requester_bubble_png";
    if (t < 48) {
      this._asset = this._avatar.getAvatarRendererAsset(o);
      a = -80;
      s = 32;
    } else {
      this._asset = this._avatar.getAvatarRendererAsset(o);
    }
    if (this._avatar.posture === AvatarAction.POSTURE_SIT) {
      a += s / 2;
    } else {
      if (this._avatar.posture === AvatarAction.POSTURE_LAY) {
        a += s;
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
    roomObjectSprite.offsetY = a;
    roomObjectSprite.relativeDepth = -0.02;
  }
};
