var FlatControllersEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatControllersEvent");
  }
  constructor(callback) {
    super(callback, FlatControllersMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
