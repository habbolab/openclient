var MiniMailUnreadCountEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MiniMailUnreadCountEvent");
  }
  constructor(e) {
    super(e, MiniMailUnreadCountMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
