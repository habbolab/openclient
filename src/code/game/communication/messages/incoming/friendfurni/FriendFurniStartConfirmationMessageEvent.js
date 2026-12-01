var FriendFurniStartConfirmationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendFurniStartConfirmationMessageEvent");
  }
  constructor(e) {
    super(e, FriendFurniStartConfirmationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
