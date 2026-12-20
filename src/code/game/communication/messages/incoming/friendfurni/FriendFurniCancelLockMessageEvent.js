var FriendFurniCancelLockMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendFurniCancelLockMessageEvent");
  }
  constructor(callback) {
    super(callback, FriendFurniCancelLockMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
