var WiredSaveSuccessEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredSaveSuccessEvent");
  }
  constructor(e) {
    super(e, WiredSaveSuccessParser);
  }
  getParser() {
    return this._parser;
  }
};
