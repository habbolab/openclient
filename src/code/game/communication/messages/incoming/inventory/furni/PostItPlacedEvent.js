var PostItPlacedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PostItPlacedEvent");
  }
  constructor(e) {
    super(e, PostItPlacedParser);
  }
  getParser() {
    return this._parser;
  }
};
