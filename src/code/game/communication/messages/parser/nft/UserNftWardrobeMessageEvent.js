var UserNftWardrobeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserNftWardrobeMessageEvent");
  }
  constructor(callback) {
    super(callback, UserNftWardrobeMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
