var AvatarImageData = class {
  static {
    __name(this, "AvatarImageData");
  }
  _bitmap_;
  _rect;
  _regPoint;
  _flipH;
  _colorTransform;
  constructor(bitmap_, t, r, flipH, colorTransform) {
    this._bitmap_ = bitmap_;
    this._rect = t.clone();
    this._regPoint = r.clone();
    this._flipH = flipH;
    this._colorTransform = colorTransform;
    if (flipH && this._regPoint != null) {
      this._regPoint.x = -this._regPoint.x + t.width;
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
