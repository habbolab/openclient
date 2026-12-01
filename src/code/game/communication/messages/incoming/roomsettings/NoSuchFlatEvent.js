var NoSuchFlatEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NoSuchFlatEvent");
  }
  constructor(e) {
    super(e, NoSuchFlatMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
