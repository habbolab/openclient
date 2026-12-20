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
  constructor(e, t, eventDispatcher, landingView, s) {
    super(e, t, eventDispatcher, landingView, s);
    let o = s.split(";");
    let d = o[0] ?? "";
    this._startRadius = Number(o[2] ?? 0);
    this._initialAngle = Number(o[3] ?? 0);
    this._speedRadius = Number(o[4] ?? 0);
    this._angularSpeed = Number(o[5] ?? 0);
    this._centerX = Number(o[6] ?? 0);
    this._centerY = Number(o[7] ?? 0);
    this._posRadius = this._startRadius;
    this._spiralAngle = this._initialAngle;
    if (this.sprite != null) {
      this.sprite.assetUri = `${landingView.getProperty("image.library.url")}reception/${d}.png`;
    }
  }
  update(e) {
    let sprite = this.sprite;
    if (sprite == null) return;
    let r = this._posRadius === 0 ? 1e-4 : this._posRadius;
    let a = this._startRadius / r;
    let s = 1 + this._startRadius / r / 8;
    this._posRadius += e * this._speedRadius;
    this._spiralAngle += e * this._angularSpeed * a;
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
      sprite.width = sprite.bitmapData.width / s;
      sprite.height = sprite.bitmapData.height / s;
    }
  }
};
