var NoSuchFlatEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NoSuchFlatEvent");
  }
  constructor(callback) {
    super(callback, NoSuchFlatMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
