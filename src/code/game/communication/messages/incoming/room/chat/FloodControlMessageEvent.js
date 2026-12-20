var FloodControlMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FloodControlMessageEvent");
  }
  constructor(callback) {
    super(callback, FloodControlMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
