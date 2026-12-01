var FriendFurniOtherLockConfirmedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendFurniOtherLockConfirmedMessageEvent");
  }
  constructor(e) {
    super(e, FriendFurniOtherLockConfirmedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
