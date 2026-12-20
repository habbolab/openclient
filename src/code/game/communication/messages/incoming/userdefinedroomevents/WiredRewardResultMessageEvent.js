var WiredRewardResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredRewardResultMessageEvent");
  }
  static BADGE_DONATED_CODE = 7;
  static PRODUCT_DONATED_CODE = 6;
  constructor(callback) {
    super(callback, WiredRewardResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
