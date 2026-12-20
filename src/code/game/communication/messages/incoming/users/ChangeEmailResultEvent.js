var ChangeEmailResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChangeEmailResultEvent");
  }
  constructor(callback) {
    super(callback, ChangeEmailResultParser);
  }
  getParser() {
    return this._parser;
  }
};
