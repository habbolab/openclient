var FriendFurniOtherLockConfirmedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendFurniOtherLockConfirmedMessageEvent");
  }
  constructor(callback) {
    super(callback, FriendFurniOtherLockConfirmedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
