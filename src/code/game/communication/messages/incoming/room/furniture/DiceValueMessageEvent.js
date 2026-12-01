var DiceValueMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DiceValueMessageEvent");
  }
  constructor(e) {
    super(e, DiceValueMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
