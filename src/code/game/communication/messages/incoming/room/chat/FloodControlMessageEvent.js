var FloodControlMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FloodControlMessageEvent");
  }
  constructor(e) {
    super(e, FloodControlMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
