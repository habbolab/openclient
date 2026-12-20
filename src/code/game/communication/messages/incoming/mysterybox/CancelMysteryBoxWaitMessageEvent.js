var CancelMysteryBoxWaitMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CancelMysteryBoxWaitMessageEvent");
  }
  constructor(callback) {
    super(callback, CancelMysteryBoxWaitMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
