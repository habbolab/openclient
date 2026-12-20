var RandomWalkMovingBackgroundObject = class extends BackgroundObject {
  static {
    __name(this, "RandomWalkMovingBackgroundObject");
  }
  _initialX;
  _initialY;
  _randomX;
  _randomY;
  _speedX;
  _speedY;
  _directionChangeInterval;
  _timer = 0;
  _currentX;
  _currentY;
  _randomSpeedTargetX = 0;
  _randomSpeedTargetY = 0;
  _randomSpeedStartX = 0;
  _randomSpeedStartY = 0;
  _lastDirectionChangeTime = 0;
  constructor(id, window, eventDispatcher, landingView, parameters) {
    super(id, window, eventDispatcher, landingView, parameters, false);
    let fields = parameters.split(";");
    let imageName = fields[0] ?? "";
    this._initialX = Number(fields[2] ?? 0);
    this._initialY = Number(fields[3] ?? 0);
    this._speedX = Number(fields[4] ?? 0);
    this._speedY = Number(fields[5] ?? 0);
    this._randomX = Number(fields[6] ?? 0);
    this._randomY = Number(fields[7] ?? 0);
    this._directionChangeInterval = Number(fields[8] ?? 1);
    this._currentX = this._initialX;
    this._currentY = this._initialY;
    if (this.sprite != null) {
      this.sprite.assetUri = `${landingView.getProperty("image.library.url")}${imageName}.png`;
    }
  }
  update(deltaTime) {
    let sprite = this.sprite;
    let window = this.window;
    if (sprite == null || window == null) return;
    this._timer += deltaTime;
    if (this._timer - this._lastDirectionChangeTime > this._directionChangeInterval) {
      this._randomSpeedStartX = this._randomSpeedTargetX;
      this._randomSpeedStartY = this._randomSpeedTargetY;
      this._randomSpeedTargetX = (Math.random() * 2 - 1) * this._randomX;
      this._randomSpeedTargetY = (Math.random() * 2 - 1) * this._randomY;
      this._lastDirectionChangeTime = this._timer;
    }
    let progress = Number(this._timer - this._lastDirectionChangeTime) / this._directionChangeInterval;
    this._currentX +=
      (deltaTime / 1e3) * (this._speedX + MathUtil.lerp(progress, this._randomSpeedStartX, this._randomSpeedTargetX));
    this._currentY +=
      (deltaTime / 1e3) * (this._speedY + MathUtil.lerp(progress, this._randomSpeedStartY, this._randomSpeedTargetY));
    sprite.x = this._currentX;
    sprite.y = this._currentY;
    if (
      (this._speedX > 0 && sprite.x > window.width) ||
      (this._speedX < 0 && sprite.x + sprite.width < 0) ||
      (this._speedY > 0 && sprite.y > window.height) ||
      (this._speedY < 0 && sprite.y + sprite.height < 0)
    ) {
      this._currentX = this._initialX;
      this._currentY = this._initialY;
      this.events.dispatchEvent(new PathResetEvent(this.id));
    }
  }
};
