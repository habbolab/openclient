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
  constructor(id, window, eventDispatcher, landingView, parameters) {
    super(id, window, eventDispatcher, landingView, parameters);
    let fields = parameters.split(";");
    let imageName = fields[0] ?? "";
    this._initialX = Number(fields[2] ?? 0);
    this._initialY = Number(fields[3] ?? 0);
    this._speedX = Number(fields[4] ?? 0);
    this._speedY = Number(fields[5] ?? 0);
    this._currentX = this._initialX;
    this._currentY = this._initialY;
    if (this.sprite != null) {
      this.sprite.assetUri = `${landingView.getProperty("image.library.url")}reception/${imageName}.png`;
    }
  }
  update(deltaTime) {
    let sprite = this.sprite;
    let window = this.window;
    if (!(sprite == null || window == null)) {
      this._currentX += deltaTime * this._speedX;
      this._currentY += deltaTime * this._speedY;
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
