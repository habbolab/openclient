var ChangeEmailResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChangeEmailResultEvent");
  }
  constructor(e) {
    super(e, ChangeEmailResultParser);
  }
  getParser() {
    return this._parser;
  }
};
