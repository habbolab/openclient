var ApproveNameMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ApproveNameMessageEvent");
  }
  constructor(callback) {
    super(callback, ApproveNameMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
