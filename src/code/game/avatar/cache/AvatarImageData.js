var AvatarImageData = class {
  static {
    __name(this, "AvatarImageData");
  }
  _bitmap_;
  _rect;
  _regPoint;
  _flipH;
  _colorTransform;
  constructor(bitmap_, rect, regPoint, flipH, colorTransform) {
    this._bitmap_ = bitmap_;
    this._rect = rect.clone();
    this._regPoint = regPoint.clone();
    this._flipH = flipH;
    this._colorTransform = colorTransform;
    if (flipH && this._regPoint != null) {
      this._regPoint.x = -this._regPoint.x + rect.width;
    }
  }
  dispose() {
    this._bitmap_ = null;
    this._regPoint = null;
    this._colorTransform = null;
  }
  get bitmap() {
    return this._bitmap_;
  }
  get rect() {
    return this._rect;
  }
  get regPoint() {
    return this._regPoint?.clone() ?? new FlashPoint();
  }
  get flipH() {
    return this._flipH;
  }
  get colorTransform() {
    return this._colorTransform;
  }
  get offsetRect() {
    let flashRectangle = new FlashRectangle(0, 0, this._rect.width, this._rect.height);
    let regPoint = this._regPoint ?? new FlashPoint();
    flashRectangle.offset(-regPoint.x, -regPoint.y);
    return flashRectangle;
  }
};
