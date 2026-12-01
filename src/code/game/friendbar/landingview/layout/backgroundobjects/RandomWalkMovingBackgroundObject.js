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
  constructor(e, t, r, a, s) {
    super(e, t, r, a, s, false);
    let o = s.split(";");
    let d = o[0] ?? "";
    this._initialX = Number(o[2] ?? 0);
    this._initialY = Number(o[3] ?? 0);
    this._speedX = Number(o[4] ?? 0);
    this._speedY = Number(o[5] ?? 0);
    this._randomX = Number(o[6] ?? 0);
    this._randomY = Number(o[7] ?? 0);
    this._directionChangeInterval = Number(o[8] ?? 1);
    this._currentX = this._initialX;
    this._currentY = this._initialY;
    if (this.sprite != null) {
      this.sprite.assetUri = `${a.getProperty("image.library.url")}${d}.png`;
    }
  }
  update(e) {
    let t = this.sprite;
    let r = this.window;
    if (t == null || r == null) return;
    this._timer += e;
    if (this._timer - this._lastDirectionChangeTime > this._directionChangeInterval) {
      this._randomSpeedStartX = this._randomSpeedTargetX;
      this._randomSpeedStartY = this._randomSpeedTargetY;
      this._randomSpeedTargetX = (Math.random() * 2 - 1) * this._randomX;
      this._randomSpeedTargetY = (Math.random() * 2 - 1) * this._randomY;
      this._lastDirectionChangeTime = this._timer;
    }
    let a = Number(this._timer - this._lastDirectionChangeTime) / this._directionChangeInterval;
    this._currentX += (e / 1e3) * (this._speedX + MathUtil.lerp(a, this._randomSpeedStartX, this._randomSpeedTargetX));
    this._currentY += (e / 1e3) * (this._speedY + MathUtil.lerp(a, this._randomSpeedStartY, this._randomSpeedTargetY));
    t.x = this._currentX;
    t.y = this._currentY;
    if (
      (this._speedX > 0 && t.x > r.width) ||
      (this._speedX < 0 && t.x + t.width < 0) ||
      (this._speedY > 0 && t.y > r.height) ||
      (this._speedY < 0 && t.y + t.height < 0)
    ) {
      this._currentX = this._initialX;
      this._currentY = this._initialY;
      this.events.dispatchEvent(new PathResetEvent(this.id));
    }
  }
};
