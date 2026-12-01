var ShowMysteryBoxWaitMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ShowMysteryBoxWaitMessageEvent");
  }
  constructor(e) {
    super(e, ShowMysteryBoxWaitMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
