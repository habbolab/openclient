var RequestSpamWallPostItMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RequestSpamWallPostItMessageEvent");
  }
  constructor(e) {
    super(e, RequestSpamWallPostItMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
