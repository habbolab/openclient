var NumberBubble = class {
  constructor(e, t, r) {
    this.id = e;
    this._number = t;
    this._avatar = r;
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
  update(e, t) {
    if (!(e == null || this._avatar == null)) {
      this._scale = t;
      if (this._number > 0) {
        let r = -8;
        let a = -105;
        let s = 64;
        if (t < 48) {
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
        let o = this._asset?.nativeTexture ?? null;
        if (o != null) {
          e.visible = true;
          e.asset = null;
          e.nativeTexture = o;
          e.offsetX = r;
          e.offsetY = a;
          e.relativeDepth = -0.01;
          this._numberValueFadeDirection = 1;
          this._numberValueMoving = true;
          this._numberValueMoveCounter = 0;
          e.alpha = 0;
        } else {
          e.visible = false;
        }
        return;
      }
      if (e.visible) {
        this._numberValueFadeDirection = -1;
      }
    }
  }
  animate(e) {
    if (e == null) return false;
    let t = this._asset?.nativeTexture ?? null;
    if (t != null) {
      e.asset = null;
      e.nativeTexture = t;
    }
    let r = e.alpha;
    let a = false;
    if (this._numberValueMoving) {
      this._numberValueMoveCounter++;
      if (this._numberValueMoveCounter < 10) return false;
      if (this._numberValueFadeDirection < 0) e.offsetY -= this._scale < 48 ? 2 : 4;
      else {
        let s = 4;
        if (this._scale < 48) {
          s = 8;
        }
        if (this._numberValueMoveCounter % s === 0) {
          e.offsetY -= 1;
          a = true;
        }
      }
    }
    return this._numberValueFadeDirection > 0
      ? (r < 255 && (r += 32), r >= 255 && ((r = 255), (this._numberValueFadeDirection = 0)), (e.alpha = r), true)
      : this._numberValueFadeDirection < 0
        ? (r >= 0 && (r -= 32),
          r <= 0 &&
            ((this._numberValueFadeDirection = 0), (this._numberValueMoving = false), (r = 0), (e.visible = false)),
          (e.alpha = r),
          true)
        : a;
  }
};
