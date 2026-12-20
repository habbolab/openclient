var StaticAnimatedBackgroundObject = class extends BackgroundObject {
  static {
    __name(this, "StaticAnimatedBackgroundObject");
  }
  _elapsedTime = 0;
  _imageBaseUri;
  _frameCount;
  _fps;
  _currentX;
  _currentY;
  _resetObjectIds;
  _animationStartTime = 0;
  constructor(e, t, eventDispatcher, landingView, s) {
    super(e, t, eventDispatcher, landingView, s);
    let o = s.split(";");
    this._imageBaseUri = `${landingView.getProperty("image.library.url")}reception/${o[0] ?? ""}`;
    this._frameCount = Number(o[2] ?? 0);
    this._fps = Number(o[3] ?? 1);
    this._currentX = Number(o[4] ?? 0);
    this._currentY = Number(o[5] ?? 0);
    this._resetObjectIds = String(o[6] ?? "").split(",");
    this.events.addEventListener(PathResetEvent.MOVING_OBJECT_PATH_RESET, this.onPathResetEvent);
    if (this.sprite != null) {
      this.sprite.x = this._currentX;
      this.sprite.y = this._currentY;
    }
  }
  dispose() {
    this.events.removeEventListener(PathResetEvent.MOVING_OBJECT_PATH_RESET, this.onPathResetEvent);
    super.dispose();
  }
  update(e) {
    let sprite = this.sprite;
    if (sprite == null || this._fps <= 0 || this._frameCount <= 0) return;
    let r = 1e3 / this._fps;
    let a = this._elapsedTime - this._animationStartTime;
    let s = this._frameCount - 1;
    if (this._resetObjectIds.length > 0) {
      if (a < this._frameCount * r) {
        s = Math.trunc(a / r);
      }
    } else {
      s = Math.trunc(this._elapsedTime / r) % this._frameCount;
    }
    sprite.assetUri = `${this._imageBaseUri}${s + 1}.png`;
    this._elapsedTime += e;
  }
  onPathResetEvent = __name((e) => {
    if (this._resetObjectIds.includes(String(e.objectId))) {
      this._animationStartTime = this._elapsedTime;
    }
  }, "onPathResetEvent");
};
