var MutedBubble = class {
  constructor(e, t) {
    this.id = e;
    this._avatar = t;
  }
  static {
    __name(this, "MutedBubble");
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
    let r = -15;
    let a = -110;
    let s = 64;
    if (t < 48) {
      this._asset = this._avatar.getAvatarRendererAsset("user_muted_small_png");
      r = -12;
      a = -66;
      s = 32;
    } else {
      this._asset = this._avatar.getAvatarRendererAsset("user_muted_png");
    }
    if (this._avatar.posture === AvatarAction.POSTURE_SIT) {
      a += s / 2;
    } else {
      if (this._avatar.posture === AvatarAction.POSTURE_LAY) {
        a += s;
      }
    }
    let o = this._asset?.nativeTexture ?? null;
    if (o == null) {
      e.visible = false;
      return;
    }
    e.asset = null;
    e.nativeTexture = o;
    e.offsetX = r;
    e.offsetY = a;
    e.relativeDepth = -0.02;
  }
};
