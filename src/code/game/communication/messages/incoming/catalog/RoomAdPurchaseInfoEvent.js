var RoomAdPurchaseInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomAdPurchaseInfoEvent");
  }
  constructor(e) {
    super(e, RoomAdPurchaseInfoEventParser);
  }
  getParser() {
    return this._parser;
  }
};
