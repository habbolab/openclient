var FigureSetIdAddedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FigureSetIdAddedEvent");
  }
  constructor(e) {
    super(e, FigureSetIdAddedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
