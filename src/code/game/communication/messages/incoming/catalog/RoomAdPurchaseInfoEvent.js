var RoomAdPurchaseInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomAdPurchaseInfoEvent");
  }
  constructor(callback) {
    super(callback, RoomAdPurchaseInfoEventParser);
  }
  getParser() {
    return this._parser;
  }
};
