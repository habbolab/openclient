var CancelMysteryBoxWaitMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CancelMysteryBoxWaitMessageEvent");
  }
  constructor(e) {
    super(e, CancelMysteryBoxWaitMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
