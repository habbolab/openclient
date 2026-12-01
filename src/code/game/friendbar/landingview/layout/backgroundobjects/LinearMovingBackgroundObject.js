var LinearMovingBackgroundObject = class extends BackgroundObject {
  static {
    __name(this, "LinearMovingBackgroundObject");
  }
  _initialX;
  _initialY;
  _currentX;
  _currentY;
  _speedX;
  _speedY;
  constructor(e, t, r, a, s) {
    super(e, t, r, a, s);
    let o = s.split(";");
    let d = o[0] ?? "";
    this._initialX = Number(o[2] ?? 0);
    this._initialY = Number(o[3] ?? 0);
    this._speedX = Number(o[4] ?? 0);
    this._speedY = Number(o[5] ?? 0);
    this._currentX = this._initialX;
    this._currentY = this._initialY;
    if (this.sprite != null) {
      this.sprite.assetUri = `${a.getProperty("image.library.url")}reception/${d}.png`;
    }
  }
  update(e) {
    let t = this.sprite;
    let r = this.window;
    if (!(t == null || r == null)) {
      this._currentX += e * this._speedX;
      this._currentY += e * this._speedY;
      t.x = this._currentX;
      t.y = this._currentY + r.desktop.height;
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
  }
};
