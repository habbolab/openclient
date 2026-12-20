var ShowMysteryBoxWaitMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ShowMysteryBoxWaitMessageEvent");
  }
  constructor(callback) {
    super(callback, ShowMysteryBoxWaitMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
