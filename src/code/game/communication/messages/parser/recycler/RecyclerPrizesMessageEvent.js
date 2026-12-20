var RecyclerPrizesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RecyclerPrizesMessageEvent");
  }
  constructor(callback) {
    super(callback, RecyclerPrizesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
