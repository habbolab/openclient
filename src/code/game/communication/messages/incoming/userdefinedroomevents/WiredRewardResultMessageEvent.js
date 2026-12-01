var WiredRewardResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredRewardResultMessageEvent");
  }
  static BADGE_DONATED_CODE = 7;
  static PRODUCT_DONATED_CODE = 6;
  constructor(e) {
    super(e, WiredRewardResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
