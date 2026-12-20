var BlurFilter = class BlurFilter {
  static {
    __name(this, "BlurFilter");
  }
  _blurX = 4;
  _blurY = 4;
  _quality = 1;
  constructor(blurX = 4, blurY = 4, quality = 1) {
    this.blurX = blurX;
    this.blurY = blurY;
    this.quality = quality;
  }
  get blurX() {
    return this._blurX;
  }
  set blurX(value) {
    this._blurX = Number.isNaN(value) ? 0 : Math.max(0, Math.min(255, value));
  }
  get blurY() {
    return this._blurY;
  }
  set blurY(value) {
    this._blurY = Number.isNaN(value) ? 0 : Math.max(0, Math.min(255, value));
  }
  get quality() {
    return this._quality;
  }
  set quality(value) {
    this._quality = Math.max(0, Math.min(15, value | 0));
  }
  clone() {
    return new BlurFilter(this._blurX, this._blurY, this._quality);
  }
};
