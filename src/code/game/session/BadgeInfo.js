var BadgeInfo = class {
  constructor(image, placeHolder) {
    this._image = image;
    this._placeHolder = placeHolder;
  }
  static {
    __name(this, "BadgeInfo");
  }
  get image() {
    return this._image;
  }
  get placeHolder() {
    return this._placeHolder;
  }
};
