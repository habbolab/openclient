var FigureSetIdsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FigureSetIdsEvent");
  }
  constructor(callback) {
    super(callback, FigureSetIdsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
