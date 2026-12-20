var DiceValueMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DiceValueMessageEvent");
  }
  constructor(callback) {
    super(callback, DiceValueMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
