var DanceMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DanceMessageEvent");
  }
  constructor(e) {
    super(e, DanceMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
