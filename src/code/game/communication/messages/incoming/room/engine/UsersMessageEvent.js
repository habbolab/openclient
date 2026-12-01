var UsersMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UsersMessageEvent");
  }
  constructor(e) {
    super(e, UsersMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
