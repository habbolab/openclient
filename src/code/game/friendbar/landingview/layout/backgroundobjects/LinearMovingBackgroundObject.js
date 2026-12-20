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
  constructor(e, t, eventDispatcher, landingView, s) {
    super(e, t, eventDispatcher, landingView, s);
    let o = s.split(";");
    let d = o[0] ?? "";
    this._initialX = Number(o[2] ?? 0);
    this._initialY = Number(o[3] ?? 0);
    this._speedX = Number(o[4] ?? 0);
    this._speedY = Number(o[5] ?? 0);
    this._currentX = this._initialX;
    this._currentY = this._initialY;
    if (this.sprite != null) {
      this.sprite.assetUri = `${landingView.getProperty("image.library.url")}reception/${d}.png`;
    }
  }
  update(e) {
    let sprite = this.sprite;
    let window = this.window;
    if (!(sprite == null || window == null)) {
      this._currentX += e * this._speedX;
      this._currentY += e * this._speedY;
      sprite.x = this._currentX;
      sprite.y = this._currentY + window.desktop.height;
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
  }
};
