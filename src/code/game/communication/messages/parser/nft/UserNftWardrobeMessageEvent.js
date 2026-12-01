var UserNftWardrobeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserNftWardrobeMessageEvent");
  }
  constructor(e) {
    super(e, UserNftWardrobeMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
