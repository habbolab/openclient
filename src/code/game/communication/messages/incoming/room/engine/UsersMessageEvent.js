var UsersMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UsersMessageEvent");
  }
  constructor(callback) {
    super(callback, UsersMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
