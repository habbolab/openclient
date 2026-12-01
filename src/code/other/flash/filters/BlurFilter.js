var BlurFilter = class BlurFilter {
  static {
    __name(this, "BlurFilter");
  }
  _blurX = 4;
  _blurY = 4;
  _quality = 1;
  constructor(e = 4, t = 4, r = 1) {
    this.blurX = e;
    this.blurY = t;
    this.quality = r;
  }
  get blurX() {
    return this._blurX;
  }
  set blurX(e) {
    this._blurX = Number.isNaN(e) ? 0 : Math.max(0, Math.min(255, e));
  }
  get blurY() {
    return this._blurY;
  }
  set blurY(e) {
    this._blurY = Number.isNaN(e) ? 0 : Math.max(0, Math.min(255, e));
  }
  get quality() {
    return this._quality;
  }
  set quality(e) {
    this._quality = Math.max(0, Math.min(15, e | 0));
  }
  clone() {
    return new BlurFilter(this._blurX, this._blurY, this._quality);
  }
};
