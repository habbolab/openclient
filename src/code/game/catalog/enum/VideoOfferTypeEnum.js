var VideoOfferTypeEnum = class VideoOfferTypeEnum {
  constructor(e) {
    this._value = e;
  }
  static {
    __name(this, "VideoOfferTypeEnum");
  }
  static CREDIT = new VideoOfferTypeEnum(0);
  static SNOWWAR = new VideoOfferTypeEnum(1);
  get value() {
    return this._value;
  }
  equals(e) {
    return e != null && e._value === this._value;
  }
};
