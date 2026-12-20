var SpiralMovingBackgroundObject = class extends BackgroundObject {
  static {
    __name(this, "SpiralMovingBackgroundObject");
  }
  _startRadius;
  _initialAngle;
  _posRadius;
  _spiralAngle;
  _speedRadius;
  _angularSpeed;
  _centerX;
  _centerY;
  constructor(id, window, eventDispatcher, landingView, parameters) {
    super(id, window, eventDispatcher, landingView, parameters);
    let fields = parameters.split(";");
    let imageName = fields[0] ?? "";
    this._startRadius = Number(fields[2] ?? 0);
    this._initialAngle = Number(fields[3] ?? 0);
    this._speedRadius = Number(fields[4] ?? 0);
    this._angularSpeed = Number(fields[5] ?? 0);
    this._centerX = Number(fields[6] ?? 0);
    this._centerY = Number(fields[7] ?? 0);
    this._posRadius = this._startRadius;
    this._spiralAngle = this._initialAngle;
    if (this.sprite != null) {
      this.sprite.assetUri = `${landingView.getProperty("image.library.url")}reception/${imageName}.png`;
    }
  }
  update(deltaTime) {
    let sprite = this.sprite;
    if (sprite == null) return;
    let radius = this._posRadius === 0 ? 1e-4 : this._posRadius;
    let speedFactor = this._startRadius / radius;
    let sizeDivisor = 1 + this._startRadius / radius / 8;
    this._posRadius += deltaTime * this._speedRadius;
    this._spiralAngle += deltaTime * this._angularSpeed * speedFactor;
    if (sprite.bitmapData != null) {
      if (this._posRadius <= 0) {
        this._posRadius = this._startRadius;
        sprite.width = sprite.bitmapData.width;
        sprite.height = sprite.bitmapData.height;
        this.events.dispatchEvent(new PathResetEvent(this.id));
      }
      if (this._posRadius > this._startRadius) {
        this._posRadius = 0;
        sprite.width = 0;
        sprite.height = 0;
        this.events.dispatchEvent(new PathResetEvent(this.id));
      }
    }
    if (this._spiralAngle < 0) {
      this._spiralAngle = Math.PI * 2;
    }
    if (this._spiralAngle > Math.PI * 2) {
      this._spiralAngle = 0;
    }
    sprite.x = this._centerX + Math.sin(this._spiralAngle) * this._posRadius;
    sprite.y = this._centerY + Math.cos(this._spiralAngle) * this._posRadius;
    if (sprite.bitmapData != null) {
      sprite.width = sprite.bitmapData.width / sizeDivisor;
      sprite.height = sprite.bitmapData.height / sizeDivisor;
    }
  }
};
