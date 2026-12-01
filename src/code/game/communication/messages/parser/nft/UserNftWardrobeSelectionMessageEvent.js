var UserNftWardrobeSelectionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserNftWardrobeSelectionMessageEvent");
  }
  constructor(e) {
    super(e, UserNftWardrobeSelectionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
