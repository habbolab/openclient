var PostItPlacedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PostItPlacedEvent");
  }
  constructor(callback) {
    super(callback, PostItPlacedParser);
  }
  getParser() {
    return this._parser;
  }
};
