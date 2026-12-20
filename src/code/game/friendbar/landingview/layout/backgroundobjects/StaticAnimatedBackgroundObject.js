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
  constructor(id, window, eventDispatcher, landingView, parameters) {
    super(id, window, eventDispatcher, landingView, parameters);
    let fields = parameters.split(";");
    this._imageBaseUri = `${landingView.getProperty("image.library.url")}reception/${fields[0] ?? ""}`;
    this._frameCount = Number(fields[2] ?? 0);
    this._fps = Number(fields[3] ?? 1);
    this._currentX = Number(fields[4] ?? 0);
    this._currentY = Number(fields[5] ?? 0);
    this._resetObjectIds = String(fields[6] ?? "").split(",");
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
  update(deltaTime) {
    let sprite = this.sprite;
    if (sprite == null || this._fps <= 0 || this._frameCount <= 0) return;
    let frameDuration = 1e3 / this._fps;
    let timeSinceReset = this._elapsedTime - this._animationStartTime;
    let frameIndex = this._frameCount - 1;
    if (this._resetObjectIds.length > 0) {
      if (timeSinceReset < this._frameCount * frameDuration) {
        frameIndex = Math.trunc(timeSinceReset / frameDuration);
      }
    } else {
      frameIndex = Math.trunc(this._elapsedTime / frameDuration) % this._frameCount;
    }
    sprite.assetUri = `${this._imageBaseUri}${frameIndex + 1}.png`;
    this._elapsedTime += deltaTime;
  }
  onPathResetEvent = __name((event) => {
    if (this._resetObjectIds.includes(String(event.objectId))) {
      this._animationStartTime = this._elapsedTime;
    }
  }, "onPathResetEvent");
};
