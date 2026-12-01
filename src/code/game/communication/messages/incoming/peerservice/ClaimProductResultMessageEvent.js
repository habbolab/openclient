var ClaimProductResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ClaimProductResultMessageEvent");
  }
  constructor(e) {
    super(e, ClaimProductResultParser);
  }
  getParser() {
    return this._parser;
  }
};
