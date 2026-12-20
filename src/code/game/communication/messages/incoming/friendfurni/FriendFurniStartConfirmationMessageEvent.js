var FriendFurniStartConfirmationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendFurniStartConfirmationMessageEvent");
  }
  constructor(callback) {
    super(callback, FriendFurniStartConfirmationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
