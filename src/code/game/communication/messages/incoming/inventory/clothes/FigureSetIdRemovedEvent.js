var FigureSetIdRemovedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FigureSetIdRemovedEvent");
  }
  constructor(callback) {
    super(callback, FigureSetIdRemovedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
