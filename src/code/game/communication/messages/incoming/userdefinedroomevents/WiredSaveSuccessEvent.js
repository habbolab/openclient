var WiredSaveSuccessEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredSaveSuccessEvent");
  }
  constructor(callback) {
    super(callback, WiredSaveSuccessParser);
  }
  getParser() {
    return this._parser;
  }
};
