var FigureSetIdAddedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FigureSetIdAddedEvent");
  }
  constructor(callback) {
    super(callback, FigureSetIdAddedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
