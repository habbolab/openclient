var GuideStatusBubble = class {
  constructor(e, t, r) {
    this.id = e;
    this._avatar = t;
    this._status = r;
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
  animate(e) {
    let t = this._asset?.nativeTexture ?? null;
    if (e != null && t != null) {
      e.asset = null;
      e.nativeTexture = t;
    }
    return false;
  }
  update(e, t) {
    if (e == null || this._avatar == null) return;
    e.visible = true;
    e.relativeDepth = this.relativeDepth;
    e.alpha = 255;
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
    let d = this._asset?.nativeTexture ?? null;
    if (d == null) {
      e.visible = false;
      return;
    }
    e.asset = null;
    e.nativeTexture = d;
    e.offsetX = r;
    e.offsetY = a;
    e.relativeDepth = -0.02;
  }
};
