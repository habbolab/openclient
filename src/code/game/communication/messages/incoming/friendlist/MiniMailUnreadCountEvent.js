var MiniMailUnreadCountEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MiniMailUnreadCountEvent");
  }
  constructor(callback) {
    super(callback, MiniMailUnreadCountMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
