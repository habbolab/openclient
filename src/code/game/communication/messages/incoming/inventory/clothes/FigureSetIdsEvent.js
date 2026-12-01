var FigureSetIdsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FigureSetIdsEvent");
  }
  constructor(e) {
    super(e, FigureSetIdsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
