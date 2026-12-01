var FlatControllersEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatControllersEvent");
  }
  constructor(e) {
    super(e, FlatControllersMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
