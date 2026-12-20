var RequestSpamWallPostItMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RequestSpamWallPostItMessageEvent");
  }
  constructor(callback) {
    super(callback, RequestSpamWallPostItMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
