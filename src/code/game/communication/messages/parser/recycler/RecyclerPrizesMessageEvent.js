var RecyclerPrizesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RecyclerPrizesMessageEvent");
  }
  constructor(e) {
    super(e, RecyclerPrizesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
