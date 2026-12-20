var UserNftWardrobeSelectionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserNftWardrobeSelectionMessageEvent");
  }
  constructor(callback) {
    super(callback, UserNftWardrobeSelectionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
