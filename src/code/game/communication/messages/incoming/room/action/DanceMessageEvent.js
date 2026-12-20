var DanceMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DanceMessageEvent");
  }
  constructor(callback) {
    super(callback, DanceMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
