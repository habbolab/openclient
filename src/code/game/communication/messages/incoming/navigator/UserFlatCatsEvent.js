var UserFlatCatsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserFlatCatsEvent");
  }
  constructor(callback) {
    super(callback, UserFlatCatsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
