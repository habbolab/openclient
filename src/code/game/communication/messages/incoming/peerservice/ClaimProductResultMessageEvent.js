var ClaimProductResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ClaimProductResultMessageEvent");
  }
  constructor(callback) {
    super(callback, ClaimProductResultParser);
  }
  getParser() {
    return this._parser;
  }
};
