var HandItemReceivedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HandItemReceivedMessageEvent");
  }
  constructor(e) {
    super(e, HandItemReceivedMessageParser);
  }
  get giverUserId() {
    return this._parser.giverUserId;
  }
  get handItemType() {
    return this._parser.handItemType;
  }
};
