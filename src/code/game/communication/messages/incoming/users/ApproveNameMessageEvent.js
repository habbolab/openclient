var ApproveNameMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ApproveNameMessageEvent");
  }
  constructor(e) {
    super(e, ApproveNameMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
