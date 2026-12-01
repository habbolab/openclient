var UserFlatCatsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserFlatCatsEvent");
  }
  constructor(e) {
    super(e, UserFlatCatsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
