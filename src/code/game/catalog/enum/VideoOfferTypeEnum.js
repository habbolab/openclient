var VideoOfferTypeEnum = class VideoOfferTypeEnum {
  constructor(value) {
    this._value = value;
  }
  static {
    __name(this, "VideoOfferTypeEnum");
  }
  static CREDIT = new VideoOfferTypeEnum(0);
  static SNOWWAR = new VideoOfferTypeEnum(1);
  get value() {
    return this._value;
  }
  equals(videoOfferTypeEnum) {
    return videoOfferTypeEnum != null && videoOfferTypeEnum._value === this._value;
  }
};
