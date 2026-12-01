var FriendFurniCancelLockMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendFurniCancelLockMessageEvent");
  }
  constructor(e) {
    super(e, FriendFurniCancelLockMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
